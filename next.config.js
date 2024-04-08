module.exports = (env) => {
  if (env == "phrase-development-server") {
    return {
      env: {
        MONGODB_CLIENT:
          "mongodb+srv://gaetanferron56:YAaYjcX8DI2bcihZ@cluster055.1z9vkjg.mongodb.net/?retryWrites=true&w=majority",
        MONGODB_DATABASE: "JoinUp",
        NEXTAUTH_SECRET: "sasaspoakzodzpdzpdokzpodzk",

        NEXTAUTH_URL: "http://localhost:3000/",
        // NEXTAUTH_URL: "https://join-up.vercel.app",
      },
    };
  } else {
    return {
      env: {
        MONGODB_CLIENT:
          "mongodb+srv://gaetanferron56:YAaYjcX8DI2bcihZ@cluster055.1z9vkjg.mongodb.net/?retryWrites=true&w=majority",
        MONGODB_DATABASE: "JoinUp",
        NEXTAUTH_SECRET: "sasaspoakzodzpdzpdokzpodzk",

        NEXTAUTH_URL: "http://localhost:3000/",
        // NEXTAUTH_URL: "https://join-up.vercel.app",
      },
    };
  }
};
