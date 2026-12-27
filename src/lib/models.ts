import mongoose, { Schema, type InferSchemaType, type Model, type Document } from "mongoose";

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string | null;
  email: string;
  emailVerified: Date | null;
  image: string | null;
  password: string | null;
  role: "user" | "admin";
  isGuest: boolean;
  guestExpiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema(
  {
    name: { type: String, default: null },
    email: { type: String, required: true, unique: true },
    emailVerified: { type: Date, default: null },
    image: { type: String, default: null },
    password: { type: String, default: null },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    isGuest: { type: Boolean, default: false },
    guestExpiresAt: { type: Date, default: null, index: { sparse: true, expireAfterSeconds: 0 } },
  },
  { timestamps: true }
);

export interface IAccount extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  type: string;
  provider: string;
  providerAccountId: string;
  refresh_token: string | null;
  access_token: string | null;
  expires_at: number | null;
  token_type: string | null;
  scope: string | null;
  id_token: string | null;
  session_state: string | null;
}

const AccountSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, required: true },
    provider: { type: String, required: true },
    providerAccountId: { type: String, required: true },
    refresh_token: { type: String, default: null },
    access_token: { type: String, default: null },
    expires_at: { type: Number, default: null },
    token_type: { type: String, default: null },
    scope: { type: String, default: null },
    id_token: { type: String, default: null },
    session_state: { type: String, default: null },
  },
  { timestamps: true }
);

export interface ISession extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  sessionToken: string;
  expires: Date;
}

const SessionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    sessionToken: { type: String, required: true, unique: true },
    expires: { type: Date, required: true },
  },
  { timestamps: true }
);

export interface IVerificationToken extends Document {
  _id: mongoose.Types.ObjectId;
  identifier: string;
  token: string;
  expires: Date;
}

const VerificationTokenSchema = new Schema(
  {
    identifier: { type: String, required: true },
    token: { type: String, required: true, unique: true },
    expires: { type: Date, required: true },
  },
  { timestamps: true }
);

export interface IFavorite extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  tmdbId: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  addedAt: Date;
}

const FavoriteSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    tmdbId: { type: Number, required: true },
    mediaType: { type: String, enum: ["movie", "tv"], required: true },
    title: { type: String, required: true },
    posterPath: { type: String, default: null },
    backdropPath: { type: String, default: null },
  },
  { timestamps: true }
);
FavoriteSchema.index({ userId: 1, tmdbId: 1, mediaType: 1 }, { unique: true });

export interface IWatchHistory extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  tmdbId: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  watchedAt: Date;
}

const WatchHistorySchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    tmdbId: { type: Number, required: true },
    mediaType: { type: String, enum: ["movie", "tv"], required: true },
    title: { type: String, required: true },
    posterPath: { type: String, default: null },
  },
  { timestamps: true }
);
WatchHistorySchema.index({ userId: 1, tmdbId: 1, mediaType: 1 }, { unique: true });

export interface IWatchLater extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  tmdbId: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
}

const WatchLaterSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    tmdbId: { type: Number, required: true },
    mediaType: { type: String, enum: ["movie", "tv"], required: true },
    title: { type: String, required: true },
    posterPath: { type: String, default: null },
  },
  { timestamps: true }
);
WatchLaterSchema.index({ userId: 1, tmdbId: 1, mediaType: 1 }, { unique: true });

export interface IContinueWatching extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  tmdbId: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  season: number | null;
  episode: number | null;
  position: number;
  duration: number;
  updatedAt: Date;
}

const ContinueWatchingSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    tmdbId: { type: Number, required: true },
    mediaType: { type: String, enum: ["movie", "tv"], required: true },
    title: { type: String, required: true },
    posterPath: { type: String, default: null },
    season: { type: Number, default: null },
    episode: { type: Number, default: null },
    position: { type: Number, default: 0 },
    duration: { type: Number, default: 0 },
  },
  { timestamps: true }
);
ContinueWatchingSchema.index({ userId: 1, tmdbId: 1, mediaType: 1, season: 1, episode: 1 }, { unique: true });

export interface IUserSettings extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  subtitleLanguage: string;
  autoplay: boolean;
  preferredQuality: string;
}

const UserSettingsSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    subtitleLanguage: { type: String, default: "en" },
    autoplay: { type: Boolean, default: true },
    preferredQuality: { type: String, default: "auto" },
  },
  { timestamps: true }
);

export interface IAnnouncement extends Document {
  _id: mongoose.Types.ObjectId;
  message: string;
  type: "info" | "warning" | "success" | "error";
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AnnouncementSchema = new Schema(
  {
    message: { type: String, required: true },
    type: { type: String, enum: ["info", "warning", "success", "error"], default: "info" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export interface IFeatureFlag extends Document {
  _id: mongoose.Types.ObjectId;
  key: string;
  name: string;
  enabled: boolean;
  description: string | null;
}

const FeatureFlagSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    enabled: { type: Boolean, default: true },
    description: { type: String, default: null },
  },
  { timestamps: true }
);

export interface IAppSettings extends Document {
  _id: mongoose.Types.ObjectId;
  key: string;
  value: string;
}

const AppSettingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    value: { type: String, required: true },
  },
  { timestamps: true }
);

export const User = (mongoose.models.User as Model<IUser>) || mongoose.model<IUser>("User", UserSchema);
export const Account = (mongoose.models.Account as Model<IAccount>) || mongoose.model<IAccount>("Account", AccountSchema);
export const Session = (mongoose.models.Session as Model<ISession>) || mongoose.model<ISession>("Session", SessionSchema);
export const VerificationToken = (mongoose.models.VerificationToken as Model<IVerificationToken>) || mongoose.model<IVerificationToken>("VerificationToken", VerificationTokenSchema);
export const Favorite = (mongoose.models.Favorite as Model<IFavorite>) || mongoose.model<IFavorite>("Favorite", FavoriteSchema);
export const WatchHistory = (mongoose.models.WatchHistory as Model<IWatchHistory>) || mongoose.model<IWatchHistory>("WatchHistory", WatchHistorySchema);
export const WatchLater = (mongoose.models.WatchLater as Model<IWatchLater>) || mongoose.model<IWatchLater>("WatchLater", WatchLaterSchema);
export const ContinueWatching = (mongoose.models.ContinueWatching as Model<IContinueWatching>) || mongoose.model<IContinueWatching>("ContinueWatching", ContinueWatchingSchema);
export const UserSettings = (mongoose.models.UserSettings as Model<IUserSettings>) || mongoose.model<IUserSettings>("UserSettings", UserSettingsSchema);
export const Announcement = (mongoose.models.Announcement as Model<IAnnouncement>) || mongoose.model<IAnnouncement>("Announcement", AnnouncementSchema);
export const FeatureFlag = (mongoose.models.FeatureFlag as Model<IFeatureFlag>) || mongoose.model<IFeatureFlag>("FeatureFlag", FeatureFlagSchema);
export const AppSettings = (mongoose.models.AppSettings as Model<IAppSettings>) || mongoose.model<IAppSettings>("AppSettings", AppSettingsSchema);

export const db = {
  user: User,
  account: Account,
  session: Session,
  verificationToken: VerificationToken,
  favorite: Favorite,
  watchHistory: WatchHistory,
  continueWatching: ContinueWatching,
  userSettings: UserSettings,
  announcement: Announcement,
  featureFlag: FeatureFlag,
  appSettings: AppSettings,
};
