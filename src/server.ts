import dotenv from "dotenv";
dotenv.config()
import Fastify from "fastify";
import multipart from "@fastify/multipart";
import path from "path";
import fastifyStatic from "@fastify/static";
import { memeRoutes } from "./routes/meme.routes";
import { searchRoutes } from "./routes/search.routes";


const app = Fastify({
logger: true,
});

app.register(fastifyStatic, {
    root: path.join(__dirname, "../public"),
});

app.register(multipart);
app.register(memeRoutes);
app.register(searchRoutes);

app.get("/", async () => {
    return { hello: "world" };
});

app.get("/health", async () => {
    return { status: "ok" };
});

const start = async () => {
    try {
        await app.listen({ port: 3000, host: "0.0.0.0" });
        console.log(" Server running on http://localhost:3000");
    } catch (err) {
        app.log.error(err);
        process.exit(1);
    }
};



start();
