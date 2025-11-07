import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { User, UserDocument } from './auth.model';
import { sendMail } from '../../utils/mailer';

@Injectable()
export class AuthService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  // Register a new user
  async register(email: string, password: string): Promise<string> {
    const existing = await this.userModel.findOne({ email });
    if (existing) throw new Error('Email already exists');

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    const user = new this.userModel({
      email,
      password: hashedPassword,
      code: verificationCode,
      isVerified: false,
    });

    await user.save();
    await sendMail(email, `Your verification code: ${verificationCode}`);
    return 'Verification code sent to your email';
  }

  // Verify the code sent to email
  async verifyCode(email: string, code: string): Promise<string> {
    const user = await this.userModel.findOne({ email });
    if (!user || user.code !== code) throw new Error('Invalid verification code');

    user.isVerified = true;
    user.code = null; // nullable, muammosiz
    await user.save();

    return 'Email verified successfully';
  }

  // Login user
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const user = await this.userModel.findOne({ email });
    if (!user) throw new Error('User not found');

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new Error('Invalid credentials');

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    return { token, user };
  }

  // Forgot password - send reset code
  async forgotPassword(email: string): Promise<string> {
    const user = await this.userModel.findOne({ email });
    if (!user) throw new Error('User not found');

    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    user.code = resetCode; // nullable
    await user.save();

    await sendMail(email, `Your password reset code: ${resetCode}`);
    return 'Password reset code sent to your email';
  }
}
