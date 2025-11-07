import { Resolver, Query, Mutation, Args, Context } from '@nestjs/graphql';
import * as jwt from 'jsonwebtoken';
import { AuthService } from './auth.service';
import { User, AuthResponse } from './auth.model'; // AuthResponse import qilindi

@Resolver(() => User)
export class AuthResolver {
  constructor(private authService: AuthService) {}

  @Query(() => User)
  async me(@Context() context) {
    const authHeader = context.req.headers.authorization;
    if (!authHeader) throw new Error('Unauthorized');

    const token = authHeader.split(' ')[1];
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);
    return this.authService['userModel'].findById(decoded.userId);
  }

  @Mutation(() => String)
  async register(@Args('email') email: string, @Args('password') password: string) {
    return this.authService.register(email, password);
  }

  @Mutation(() => String)
  async verifyCode(@Args('email') email: string, @Args('code') code: string) {
    return this.authService.verifyCode(email, code);
  }

  @Mutation(() => String)
  async forgotPassword(@Args('email') email: string) {
    return this.authService.forgotPassword(email);
  }

  @Mutation(() => AuthResponse) // <--- shu o‘zgardi
  async login(@Args('email') email: string, @Args('password') password: string) {
    return this.authService.login(email, password);
  }
}
