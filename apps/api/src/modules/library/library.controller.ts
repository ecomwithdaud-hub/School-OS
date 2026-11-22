import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { LibraryService } from './library.service';
import { CreateBookTitleDto } from './dto/create-book-title.dto';
import { AddBookCopyDto } from './dto/add-book-copy.dto';
import { IssueBookLoanDto } from './dto/issue-book-loan.dto';
import { ReturnBookLoanDto } from './dto/return-book-loan.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { FeatureFlagGuard } from '../../common/guards/feature-flag.guard';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { RequireFeature } from '../../common/decorators/require-feature.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permission, BookCategory, FeatureModule } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

@ApiTags('Library Management, Catalog & Circulation')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard, FeatureFlagGuard)
@RequireFeature(FeatureModule.LIBRARY)
@Controller('library')
export class LibraryController {
  constructor(private readonly libraryService: LibraryService) {}

  @Get('titles')
  @RequirePermission(Permission.LIBRARY_VIEW)
  @ApiOperation({ summary: 'List book titles in library catalog with physical copy availability' })
  @ApiQuery({ name: 'campusId', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'category', required: false, enum: BookCategory })
  @ApiResponse({ status: 200, description: 'Catalog book titles list' })
  async listTitles(
    @CurrentUser() user: UserContext,
    @Query('campusId') campusId?: string,
    @Query('search') search?: string,
    @Query('category') category?: BookCategory
  ) {
    return this.libraryService.listBookTitles(user, campusId, search, category);
  }

  @Post('titles')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission(Permission.LIBRARY_MANAGE)
  @ApiOperation({ summary: 'Register a new book title in catalog and initialize accession copies' })
  @ApiResponse({ status: 201, description: 'Book title registered successfully' })
  async createTitle(
    @CurrentUser() user: UserContext,
    @Body() dto: CreateBookTitleDto
  ) {
    return this.libraryService.createBookTitle(user, dto);
  }

  @Post('copies')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission(Permission.LIBRARY_MANAGE)
  @ApiOperation({ summary: 'Add a new physical accession copy with barcode to an existing title' })
  @ApiResponse({ status: 201, description: 'Book copy registered successfully' })
  async addCopy(
    @CurrentUser() user: UserContext,
    @Body() dto: AddBookCopyDto
  ) {
    return this.libraryService.addBookCopy(user, dto);
  }

  @Post('loans/issue')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission(Permission.BOOK_LEND)
  @ApiOperation({ summary: 'Issue a book copy on loan to student or faculty with quota enforcement' })
  @ApiResponse({ status: 201, description: 'Book loan issued successfully' })
  async issueLoan(
    @CurrentUser() user: UserContext,
    @Body() dto: IssueBookLoanDto
  ) {
    return this.libraryService.issueBookLoan(user, dto);
  }

  @Post('loans/return')
  @HttpCode(HttpStatus.OK)
  @RequirePermission(Permission.BOOK_RETURN)
  @ApiOperation({ summary: 'Return borrowed book, calculate overdue fine, and post GL journal' })
  @ApiResponse({ status: 200, description: 'Book returned and fine accounted' })
  async returnLoan(
    @CurrentUser() user: UserContext,
    @Body() dto: ReturnBookLoanDto
  ) {
    return this.libraryService.returnBookLoan(user, dto);
  }

  @Get('loans')
  @RequirePermission(Permission.LIBRARY_VIEW)
  @ApiOperation({ summary: 'List library book loans with real-time overdue tracking' })
  @ApiQuery({ name: 'campusId', required: false, type: String })
  @ApiQuery({ name: 'borrowerId', required: false, type: String })
  @ApiQuery({ name: 'overdueOnly', required: false, type: Boolean })
  @ApiResponse({ status: 200, description: 'List of book loans' })
  async listLoans(
    @CurrentUser() user: UserContext,
    @Query('campusId') campusId?: string,
    @Query('borrowerId') borrowerId?: string,
    @Query('overdueOnly') overdueOnly?: boolean
  ) {
    return this.libraryService.listLoans(user, campusId, borrowerId, overdueOnly);
  }
}
