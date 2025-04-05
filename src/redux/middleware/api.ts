import { Middleware } from "@reduxjs/toolkit";

// Removing middleware logic with security loophole
export const apiMiddleware: Middleware = 
  () => 
  (next) => 
  (action) => {
    return next(action);
  };
