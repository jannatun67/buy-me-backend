import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export enum UserRole {
  User = 'user',
  Admin = 'admin',
}

@Schema({ _id: false })
export class AlertPreferences {
  @Prop({ type: Boolean, default: true })
  pushAlerts!: boolean;

  @Prop({ type: Boolean, default: true })
  emailAlerts!: boolean;
}

export const AlertPreferencesSchema =
  SchemaFactory.createForClass(AlertPreferences);

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true, versionKey: false })
export class User {
  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true,
  })
  email!: string;

  @Prop({ required: true, select: false })
  passwordHash!: string;

  @Prop({ required: true, trim: true, maxlength: 4 })
  initials!: string;

  @Prop({
    type: String,
    enum: Object.values(UserRole),
    default: UserRole.User,
  })
  role!: UserRole;

  @Prop({
    type: AlertPreferencesSchema,
    default: () => ({ pushAlerts: true, emailAlerts: true }),
  })
  alertPreferences!: AlertPreferences;

  @Prop({ type: String, select: false, default: null })
  refreshTokenHash!: string | null;

  @Prop({ type: Boolean, default: true })
  isActive!: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);
