import express from "express";
import helloRoute from "./routes/helloRoutes.js";

const app = express();

const PORT = 3000;

app.use("/test", helloRoute);

app.listen(PORT, () => {
  console.log(`Server is listening on PORT ${PORT}`);
});
