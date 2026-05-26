import {
  Controller, Post, Get, Patch, Body, Param, Query,
  Request, UseGuards, HttpCode, HttpStatus, ParseIntPipe, Headers,
} from '@nestjs/common';
import { BusinessService } from './business.service';
import { AuthGuard } from '@nestjs/passport';
import { SubscriptionGuard, RequireQuota } from './guards/subscription.guard';

@Controller('api/business')
export class BusinessController {
  constructor(private readonly businessService: BusinessService) {}

  // ─── Public Auth ─────────────────────────────────────────────────────────

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  register(@Body() body: any) {
    return this.businessService.register(body);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() body: { email: string; password: string }) {
    return this.businessService.login(body.email, body.password);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  forgotPassword(@Body() body: { email: string }) {
    return this.businessService.forgotPassword(body.email);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  resetPassword(@Body() body: { token: string; password: string }) {
    return this.businessService.resetPassword(body.token, body.password);
  }

  // ─── Authenticated Business Routes ───────────────────────────────────────

  @UseGuards(AuthGuard('jwt'))
  @Get('dashboard')
  getDashboard(@Request() req: any) {
    return this.businessService.getDashboard(req.user.userId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('campaigns')
  getCampaigns(@Request() req: any) {
    return this.businessService.getCampaigns(req.user.userId);
  }

  @UseGuards(AuthGuard('jwt'), SubscriptionGuard)
  @RequireQuota('campaigns')
  @Post('campaigns')
  @HttpCode(HttpStatus.CREATED)
  createCampaign(@Request() req: any, @Body() body: any) {
    return this.businessService.createCampaign(req.user.userId, body);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch('campaigns/:id/status')
  updateCampaignStatus(
    @Request() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { status: string },
  ) {
    return this.businessService.updateCampaignStatus(req.user.userId, id, body.status);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('leads')
  getLeads(@Request() req: any, @Query('status') status?: string) {
    return this.businessService.getLeads(req.user.userId, status);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch('leads/:id')
  updateLead(
    @Request() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { status: string; notes?: string },
  ) {
    return this.businessService.updateLeadStatus(req.user.userId, id, body.status, body.notes);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('subscription')
  getSubscription(@Request() req: any) {
    return this.businessService.getSubscription(req.user.userId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('subscription')
  @HttpCode(HttpStatus.CREATED)
  createSubscription(@Request() req: any, @Body() body: { plan: string; instamojo_ref?: string }) {
    return this.businessService.createSubscription(req.user.userId, body);
  }

  @Get('subscription/plans')
  getPlans() {
    return this.businessService.getPlans();
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('subscription/usage')
  getSubscriptionUsage(@Request() req: any) {
    return this.businessService.getSubscriptionUsage(req.user.userId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('subscription/razorpay-order')
  @HttpCode(HttpStatus.CREATED)
  createRazorpayOrder(@Request() req: any, @Body() body: { planName: string }) {
    return this.businessService.createRazorpayOrder(req.user.userId, body.planName);
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('subscription/razorpay-verify')
  @HttpCode(HttpStatus.OK)
  verifyRazorpayPayment(
    @Request() req: any,
    @Body() body: {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
      planName: string;
    },
  ) {
    return this.businessService.verifyRazorpayPayment(req.user.userId, body);
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('subscription/buy-addon')
  @HttpCode(HttpStatus.OK)
  buyAddon(
    @Request() req: any,
    @Body() body: { addonId: string; razorpay_order_id?: string; razorpay_payment_id?: string },
  ) {
    return this.businessService.buyAddon(req.user.userId, body);
  }

  @Post('subscription/razorpay-webhook')
  @HttpCode(HttpStatus.OK)
  processRazorpayWebhook(
    @Body() body: any,
    @Headers('x-razorpay-signature') signature: string,
  ) {
    return this.businessService.processRazorpayWebhook(body, signature);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('analytics')
  getAnalytics(@Request() req: any) {
    return this.businessService.getAnalytics(req.user.userId);
  }

  // ─── Admin Routes ─────────────────────────────────────────────────────────

  @UseGuards(AuthGuard('jwt'))
  @Get('admin/list')
  adminList(
    @Query('plan') plan?: string,
    @Query('category') category?: string,
    @Query('is_verified') is_verified?: string,
  ) {
    return this.businessService.adminListBusinesses({
      plan,
      category,
      is_verified: is_verified !== undefined ? is_verified === 'true' : undefined,
    });
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch('admin/:id/verify')
  adminVerify(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { verified: boolean },
  ) {
    return this.businessService.adminVerifyBusiness(id, body.verified);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('admin/campaigns')
  adminListCampaigns() {
    return this.businessService.adminListCampaigns();
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch('admin/campaigns/:id/delivery')
  adminSetDelivery(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { delivery_mode: 'sponsored' | 'whatsapp_broadcast' },
  ) {
    return this.businessService.adminSetCampaignDelivery(id, body.delivery_mode);
  }
}
