import { Middleware } from "@reduxjs/toolkit";
import axios from "axios";

export const apiMiddleware: Middleware =
  ({ dispatch, getState }) =>
  (next) =>
  async (action) => {
    if (!action.meta?.api) {
      return next(action);
    }

    const { url, method, data, onSuccess, onError } = action.meta.api;
    const token = getState().auth.token;

    try {
      const response = await axios({
        url: `${process.env.NEXT_PUBLIC_API_URL}${url}`,
        method,
        data,
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined,
        },
      });

      if (onSuccess) {
        dispatch(onSuccess(response.data));
      }

      return next(action);
    } catch (error) {
      if (onError) {
        dispatch(onError(error));
      }
      return next(action);
    }
  };
