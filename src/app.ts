import express, { Application, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { env, isProd } from "./config/env";
import { apiLimiter } from "./middleware/rateLimiter";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler";
import routes from "./routes";

const app: Application = express();

app.set("trust proxy", 1); // if our app running behind load balancer or reverse proxy it tell the express to trust one proxy hop by clint ip address 
app.use(helmet()); // it use to reduce exposure to common browser based attacks
app.use(cors({ origin: env.corsOrigin, credentials: true })); // prevent cors error
app.use(express.json({ limit: "10kb" })); // by this we can access req.body, req.params
app.use(express.urlencoded({ extended: true }));  // use to access the html form data information 
app.use(cookieParser()); // use to access the cookies present in the request 
if (!isProd) app.use(morgan("dev")); // add log when a api hit
app.use("/api", apiLimiter);

app.get("/health", (_req: Request, res: Response) => {
  res.json({ success: true, message: "CRM API is running fine", data: { uptime: process.uptime() } });
}); // to check the duration the app is running

app.use("/api/v1", routes); // routes with prefix 

app.use(notFoundHandler); // not found rout error handel
app.use(errorHandler); // error found in request or operation the handeler will call

export default app;