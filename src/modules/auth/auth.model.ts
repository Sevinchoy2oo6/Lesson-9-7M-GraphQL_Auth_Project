// src/modules/auth/auth.model.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Field, ObjectType } from '@nestjs/graphql';

export type UserDocument = User & Document;

@ObjectType() // GraphQL uchun type
@Schema()
export class User {
  @Field()
  @Prop({ required: true, unique: true })
  email: string;

  @Field()
  @Prop({ required: true })
  password: string;

  @Field(() => String, { nullable: true }) // GraphQL uchun nullable va type ko‘rsatildi
  @Prop({ type: String, default: null })   // Mongoose uchun nullable
  code?: string | null;

  @Field()
  @Prop({ default: false })
  isVerified: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);

// ----------------------
// AuthResponse for login mutation
// ----------------------
@ObjectType()
export class AuthResponse {
  @Field()
  token: string;

  @Field(() => User)
  user: User;
}
