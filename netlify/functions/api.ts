import serverless from "serverless-http";
import { createExpressApp } from "../../server";

let serverlessApp: any;

export const handler = async (event: any, context: any) => {
  try {
    if (!serverlessApp) {
      console.log("Initializing Express App for Serverless...");
      const app = await createExpressApp();
      serverlessApp = serverless(app);
    }
    return await serverlessApp(event, context);
  } catch (error: any) {
    console.error("SERVERLESS FUNCTION CRASH:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ 
        error: "Internal Server Error in Netlify Function",
        message: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      }),
      headers: { "Content-Type": "application/json" }
    };
  }
};
