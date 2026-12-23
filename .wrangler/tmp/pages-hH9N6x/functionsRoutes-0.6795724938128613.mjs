import { onRequest as __media__file__ts_onRequest } from "/home/user/orbike-website/functions/media/[file].ts"

export const routes = [
    {
      routePath: "/media/:file",
      mountPath: "/media",
      method: "",
      middlewares: [],
      modules: [__media__file__ts_onRequest],
    },
  ]