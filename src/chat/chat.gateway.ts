import { 
  WebSocketGateway, 
  WebSocketServer, 
  OnGatewayConnection, 
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service'; // <-- Import Redis

@WebSocketGateway({ cors: { origin: '*' } })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  
  @WebSocketServer()
  server: Server;

  constructor(
    private jwtService: JwtService,
    private prisma: PrismaService,
    private redis: RedisService // <-- Inject Redis here
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token || client.handshake.headers?.authorization?.split(' ')[1];
      if (!token) return client.disconnect();

      const payload = this.jwtService.verify(token, { secret: 'SUPER_SECRET_KEY_CHANGE_THIS_LATER' });
      client.data.user = { id: payload.sub, email: payload.email };
      
      // --- REDIS ACTION: Mark User Online ---
      // We set a string key "user:status:userId" to value "online"
      await this.redis.client.set(`user:status:${payload.sub}`, 'online');
      
      // Broadcast to everyone that this user came online
      this.server.emit('presenceChange', { userId: payload.sub, status: 'online' });

      console.log(`🚀 Client connected: ${client.id}`);
    } catch (err) {
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    if (client.data.user) {
      const userId = client.data.user.id;
      
      // --- REDIS ACTION: Mark User Offline ---
      // Instead of deleting, we set the status to offline and give it an expiration time (TTL) of 60 seconds
      // If they reconnect immediately (e.g., app reload, switching apps), it prevents status flickering
      await this.redis.client.set(`user:status:${userId}`, 'offline', 'EX', 60);
      
      this.server.emit('presenceChange', { userId, status: 'offline' });
    }
    console.log(`🛑 Client disconnected: ${client.id}`);
  }

  // --- NEW LIGHTWEIGHT TYPING INDICATOR LOOP ---

  @SubscribeMessage('typing') // Client sends: socket.emit('typing', { channelId: '123', isTyping: true })
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { channelId: string; isTyping: boolean }
  ) {
    // Instead of touching the database, we instantly skip disk lag and 
    // broadcast the raw event to everyone else inside the workspace room partition.
    client.to(data.channelId).emit('userTyping', {
      userId: client.data.user.id,
      email: client.data.user.email,
      isTyping: data.isTyping,
    });
  }

  // --- NEW WORKSPACE ACTIONS ---

  @SubscribeMessage('joinChannel') // <-- Client sends: socket.emit('joinChannel', { channelId: '123' })
  handleJoinChannel(
    @ConnectedSocket() client: Socket, 
    @MessageBody() data: { channelId: string }
  ) {
    // Socket.io has built-in rooms. This places the user into a specific room partition.
    client.join(data.channelId);
    console.log(`👤 User ${client.data.user.email} joined channel room: ${data.channelId}`);
    
    // Send a message confirming they successfully entered the room
    client.emit('joinedChannel', { channelId: data.channelId, status: 'success' });
  }

  @SubscribeMessage('sendMessage') // <-- Client sends: socket.emit('sendMessage', { channelId: '123', content: 'Hey!' })
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { channelId: string; content: string }
  ) {
    const userId = client.data.user.id;

    // 1. Asynchronously save the message to our PostgreSQL DB using Prisma
    const savedMessage = await this.prisma.message.create({
      data: {
        content: data.content,
        channelId: data.channelId,
        userId: userId,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true } // Include author info for the UI
        }
      }
    });

    // 2. Broadcast this saved message packet to EVERYONE inside that specific channel room
    // .to() narrows down the target to just that room, ensuring text doesn't bleed across channels
    this.server.to(data.channelId).emit('newMessage', savedMessage);
    
    console.log(`💬 Message from ${client.data.user.email} broadcasted to room ${data.channelId}`);
  }
  
  // Add SubscribeMessage handlers inside your existing ChatGateway class structure
	@SubscribeMessage('joinDocument') // Client emits: socket.emit('joinDocument', { docId: 'doc-uuid-xyz' })
	handleJoinDocument(
		@ConnectedSocket() client: Socket,
		@MessageBody() data: { docId: string }
	) {
		// Place the user's socket connection into an isolated document room stream
		client.join(`doc:${data.docId}`);
		console.log(`📄 User ${client.data.user.email} is now editing document: ${data.docId}`);
	}

	@SubscribeMessage('syncDocument') // Client emits: socket.emit('syncDocument', { docId: 'xyz', patch: {...}, fullContent: '...' })
	async handleSyncDocument(
		@ConnectedSocket() client: Socket,
		@MessageBody() data: { docId: string; patch: any; fullContent: string }
	) {
		// 1. Instantly broadcast the input patch and cursor variations to everyone else in the document room
		// .except(client.id) ensures the person typing doesn't get their own text echoed back to them!
		client.to(`doc:${data.docId}`).emit('documentUpdated', {
		  patch: data.patch,
		  userId: client.data.user.id
		});

		// 2. Optimization Strategy: Auto-save throttling
		// Instead of blocking with a database await here on every keystroke, we can leverage Redis 
		// or a simple background task to commit the "fullContent" back to Postgres asynchronously.
		// For our MVP blueprint, we will update Postgres in the background:
		this.prisma.document.update({
		  where: { id: data.docId },
		  data: { content: data.fullContent }
		}).catch(err => console.error(`Failed to auto-save document ${data.docId}:`, err));
	}
}
