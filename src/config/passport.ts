import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { env } from "./env";
import { User } from "../modules/user/user.model";

if (env.googleClientId && env.googleClientSecret && env.googleCallbackUrl) {
  passport.use(new GoogleStrategy({
    clientID: env.googleClientId,
    clientSecret: env.googleClientSecret,
    callbackURL: env.googleCallbackUrl
  }, async (_accessToken, _refreshToken, profile, done) => {
    try {
      const email = profile.emails?.[0]?.value?.toLowerCase();
      if (!email) return done(new Error("Google account did not provide an email"));

      let user = await User.findOne({
        $or: [{ googleId: profile.id }, { email }]
      });

      if (!user) {
        user = await User.create({
          name: profile.displayName || "Google User",
          username: `${(profile.username || profile.id).toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 18)}_${profile.id.slice(-5)}`,
          email,
          googleId: profile.id,
          provider: "google",
          isEmailVerified: true
        });
      } else {
        user.googleId = profile.id;
        user.isEmailVerified = true;
        await user.save();
      }
      return done(null, user);
    } catch (error) {
      return done(error as Error);
    }
  }));
}

export default passport;
