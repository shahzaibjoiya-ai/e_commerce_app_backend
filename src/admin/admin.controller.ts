import { Controller, Get, UseGuards, Param, Delete } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

/**
 * This controller demonstrates how to use authentication guards and decorators
 * to protect routes and enforce role-based access control
 */
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminController {
  constructor(private prisma: PrismaService) {}

  /**
   * Get all users - Admin only
   */
  @Get('users')
  async getAllUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isEmailVerified: true,
        createdAt: true,
      },
    });
  }

  /**
   * Get user by ID - Admin only
   */
  @Get('users/:id')
  async getUserById(@Param('id') userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isEmailVerified: true,
        createdAt: true,
      },
    });
  }

  /**
   * Delete user - Admin only
   */
  @Delete('users/:id')
  async deleteUser(@Param('id') userId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { deletedAt: new Date() },
    });
  }

  /**
   * Get current admin info
   */
  @Get('me')
  async getAdminInfo(@CurrentUser() user: any) {
    return {
      message: 'Admin information',
      user,
    };
  }
}
