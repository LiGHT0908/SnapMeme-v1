import { FastifyInstance } from "fastify";
import { searchMemes } from "../controllers/search.controller";


export async function searchRoutes(app: FastifyInstance) {

    app.post("/search", searchMemes);

}

