import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { StudentsService } from './students.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { BulkImportStudentsDto } from './dto/import-student.dto';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { Permission } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';
import { CampusCode, GradeTier } from '@prisma/client';

@ApiTags('Students & Admissions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  @RequirePermission(Permission.STUDENT_VIEW)
  @ApiOperation({ summary: 'List students with campus filtering, pagination, and search' })
  @ApiQuery({ name: 'campusCode', enum: CampusCode, required: false })
  @ApiQuery({ name: 'gradeTier', enum: GradeTier, required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async listStudents(
    @CurrentUser() user: UserContext,
    @Query('campusCode') campusCode?: CampusCode,
    @Query('gradeTier') gradeTier?: GradeTier,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string
  ) {
    return this.studentsService.listStudents(user, {
      campusCode,
      gradeTier,
      search,
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
  }

  @Get(':id')
  @RequirePermission(Permission.STUDENT_VIEW)
  @ApiOperation({ summary: 'Get student details, enrollments, and family relations' })
  async getStudentById(
    @CurrentUser() user: UserContext,
    @Param('id') studentId: string
  ) {
    return this.studentsService.getStudentById(user, studentId);
  }

  @Post()
  @RequirePermission(Permission.STUDENT_CREATE)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Admit and enroll a new student with decoupled family linkage' })
  async createStudent(
    @CurrentUser() user: UserContext,
    @Body() dto: CreateStudentDto
  ) {
    return this.studentsService.createStudent(user, dto);
  }

  @Post('import')
  @RequirePermission(Permission.STUDENT_CREATE)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Bulk CSV student import with dry-run validation report' })
  async importStudents(
    @CurrentUser() user: UserContext,
    @Body() dto: BulkImportStudentsDto
  ) {
    return this.studentsService.importStudentsCsv(user, dto);
  }
}
