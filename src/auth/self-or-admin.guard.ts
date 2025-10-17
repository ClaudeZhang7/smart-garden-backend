// src/auth/self-or-admin.guard.ts
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { UserRole } from '../users/enums/user-role.enum';

@Injectable()
export class SelfOrAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const { user, params } = request;
    if (user.uid === params.uid || user.roles.includes(UserRole.ADMIN_ROLE)) {
      return true;
    }
    throw new ForbiddenException('Access denied');
  }
}