import { 
  Body, Controller, Get, Param, NotFoundException, ForbiddenException, 
  Post, Patch, Delete, UseGuards, Request, ParseUUIDPipe 
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from './entities/user.entity';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SelfOrAdminGuard } from '../auth/self-or-admin.guard';
import { RolesGuard } from 'src/auth/roles.guard';
import { UserRole } from './enums/user-role.enum';
import { Roles } from 'src/auth/roles.decorator';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Créer un nouvel utilisateur' })
  @ApiResponse({ status: 201, description: 'Utilisateur créé avec succès', type: User })
  async create(@Body() createUserDto: CreateUserDto): Promise<Partial<User>> {
    return this.usersService.create(createUserDto);
  }

  @UseGuards(JwtAuthGuard, SelfOrAdminGuard)
  @Get(':uid')
  @ApiOperation({ summary: 'Récupérer un utilisateur par UID' })
  @ApiParam({ name: 'uid', description: 'Identifiant unique de l’utilisateur', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({ status: 200, description: 'Utilisateur récupéré avec succès', type: User })
  @ApiResponse({ status: 404, description: 'Utilisateur non trouvé' })
  async findOne(@Param('uid', new ParseUUIDPipe()) uid: string, @Request() req): Promise<Partial<User>> {
    const user = await this.usersService.findOne(uid);
    if (!user) throw new NotFoundException(`User with UID ${uid} not found`);
    return user;
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN_ROLE)
  @Patch(':uid/make-admin')
  @ApiOperation({ summary: 'Promouvoir un utilisateur en admin' })
  @ApiParam({ name: 'uid', description: 'UID de l’utilisateur à promouvoir', example: '123e4567-e89b-12d3-a456-426614174000' })
  async makeAdmin(@Param('uid', new ParseUUIDPipe()) uid: string) {
    return this.usersService.makeAdmin(uid);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN_ROLE)
  @Patch(':uid/revoke-admin')
  @ApiOperation({ summary: 'Révoquer le rôle admin d’un utilisateur' })
  @ApiParam({ name: 'uid', description: 'UID de l’utilisateur dont on révoque le rôle', example: '123e4567-e89b-12d3-a456-426614174000' })
  async revokeAdmin(@Param('uid', new ParseUUIDPipe()) uid: string, @Request() req) {
    return this.usersService.revokeAdmin(uid, req.user.uid);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN_ROLE)
  @Delete(':uid')
  @ApiOperation({ summary: 'Supprimer un utilisateur' })
  @ApiParam({ name: 'uid', description: 'UID de l’utilisateur à supprimer', example: '123e4567-e89b-12d3-a456-426614174000' })
  async deleteUser(@Param('uid', new ParseUUIDPipe()) uid: string, @Request() req) {
    return this.usersService.deleteUser(uid, req.user.uid);
  }

  @UseGuards(JwtAuthGuard, SelfOrAdminGuard)
  @Patch(':uid')
  @ApiOperation({ summary: 'Mettre à jour son profil utilisateur' })
  @ApiParam({ name: 'uid', description: 'UID de l’utilisateur à mettre à jour', example: '123e4567-e89b-12d3-a456-426614174000' })
  async updateProfile(
    @Param('uid', new ParseUUIDPipe()) uid: string,
    @Request() req,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.updateUserProfile(uid, req.user.uid, updateUserDto);
  }

  @UseGuards(JwtAuthGuard, SelfOrAdminGuard)
  @Patch(':uid/password')
  @ApiOperation({ summary: 'Mettre à jour son mot de passe' })
  @ApiParam({ name: 'uid', description: 'UID de l’utilisateur dont le mot de passe sera mis à jour', example: '123e4567-e89b-12d3-a456-426614174000' })
  async updatePassword(
    @Param('uid', new ParseUUIDPipe()) uid: string,
    @Request() req,
    @Body() dto: UpdatePasswordDto,
  ) {
    if (req.user.uid !== uid) throw new ForbiddenException('You can only change your own password');
    return this.usersService.updatePassword(uid, dto);
  }
}