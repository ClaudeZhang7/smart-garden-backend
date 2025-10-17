import { Body, Controller, Get, Param, NotFoundException, ForbiddenException, Post, Patch, Delete, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from './entities/user.entity';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SelfOrAdminGuard } from '../auth/self-or-admin.guard';
import { RolesGuard } from 'src/auth/roles.guard';
import { UserRole } from './enums/user-role.enum';
import { Roles } from 'src/auth/roles.decorator';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';

@ApiTags('users')
@ApiBearerAuth() // Indique que cette route nécessite une authentification par token
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  async create(@Body() createUserDto: CreateUserDto): Promise<Partial<User>> {
    return this.usersService.create(createUserDto);
  }

  // ← Route protégée par JWT
  @UseGuards(JwtAuthGuard, SelfOrAdminGuard)
  @Get(':uid')
  async findOne(@Param('uid') uid: string, @Request() req): Promise<Partial<User>> {
    const user = await this.usersService.findOne(uid);
    if (!user) {
      throw new NotFoundException(`User with UID ${uid} not found`);
    }

    console.log('User making request:', req.user); // contient uid, email, roles
    return user;
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN_ROLE) // Seuls les ADMIN_ROLE peuvent accéder à cette route
  @Patch(':uid/make-admin')
  async makeAdmin(@Param('uid') uid: string) {
   return this.usersService.makeAdmin(uid);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN_ROLE) // Seuls les ADMIN_ROLE peuvent accéder à cette route
  @Patch(':uid/revoke-admin')
  async revokeAdmin(@Param('uid') uid: string, @Request() req) {
    return this.usersService.revokeAdmin(uid, req.user.uid);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN_ROLE) // Seuls les ADMIN_ROLE peuvent accéder à cette route
  @Delete(':uid')
  async deleteUser(@Param('uid') uid: string, @Request() req) {
    return this.usersService.deleteUser(uid, req.user.uid);
  }

  @UseGuards(JwtAuthGuard, SelfOrAdminGuard)
  @Patch(':uid')
  async updateProfile(
    @Param('uid') uid: string,
    @Request() req,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.updateUserProfile(uid, req.user.uid, updateUserDto);
  }

  @UseGuards(JwtAuthGuard, SelfOrAdminGuard)
  @Patch(':uid/password')
  async updatePassword(
  @Param('uid') uid: string,
  @Request() req,
  @Body() dto: UpdatePasswordDto,
) {
   if (req.user.uid !== uid) {
    throw new ForbiddenException('You can only change your own password');
   }

  return this.usersService.updatePassword(uid, dto);
  }
}