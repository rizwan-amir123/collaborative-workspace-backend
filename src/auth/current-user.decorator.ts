import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// Custom decorator to quickly access req.user without typing out request objects manually
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
