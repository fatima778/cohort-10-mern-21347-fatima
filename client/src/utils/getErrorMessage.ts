import axios from 'axios';

export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? 'Could not reach the server';
  }
  return 'Something went wrong';
};
