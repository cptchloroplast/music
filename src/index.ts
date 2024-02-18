import { Router } from "itty-router"
import { Worker } from "@okkema/worker"
import type { Environment } from "./environment"
import { Callback, Login } from "./routes"

const router = Router()
router.get("/login", Login)
router.get("/callback", Callback)
// TODO: add logout route
router.all("*", () => new Response("Not Found", { status: 404 }))

export default Worker<Environment>({
  fetch(request, environment, context) {
    return router.handle(request, environment, context)
  },
})
