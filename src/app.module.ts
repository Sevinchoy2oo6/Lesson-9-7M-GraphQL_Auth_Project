import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GraphQLModule } from '@nestjs/graphql';
import { join } from 'path';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { AuthModule } from './modules/auth/auth.module';
import * as dotenv from 'dotenv';

dotenv.config();

@Module({
  imports: [
    // MongoDB bilan ulanish
    MongooseModule.forRoot(process.env.MONGO_URI!),

    // GraphQL konfiguratsiyasi
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,           // ⚡ bu yangi required property
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      playground: true,
    }),

    // Auth moduli
    AuthModule,
  ],
})
export class AppModule {}
