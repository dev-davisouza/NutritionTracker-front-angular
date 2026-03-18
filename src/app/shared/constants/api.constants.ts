import { environment } from '@/environments/environment';

export const API = {
  BASE_URL: environment.apiUrl,

  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    LOGOUT_ALL: '/auth/logout-all',
  },

  FOODS: {
    BASE: '/foods',
    SEARCH: '/foods/search',
    NUTRIENTS: (foodId: number) => `/foods/${foodId}/nutrients`,
  },

  MEALS: {
    BASE: '/meals',
    BY_USER: (userId: number) => `/meals/user/${userId}`,
    BY_DATE: (userId: number) => `/meals/user/${userId}/date`,
    BY_TYPE: (userId: number, type: string) => `/meals/user/${userId}/type/${type}`,
    ITEMS: (mealId: number) => `/meals/${mealId}/items`,
  },

  USERS: {
    BASE: '/users',
    BY_ID: (id: number) => `/users/${id}`,
    WEIGHT: (id: number) => `/users/${id}/weight`,
    ACTIVITY: (id: number) => `/users/${id}/activity-level`,
    CHECK_EMAIL: '/users/check-email',
    CHECK_USERNAME: '/users/check-username',
  },

  PROGRESS: {
    LOGS: '/progress/logs',
    LOG_BY_ID: (id: number) => `/progress/logs/${id}`,
    LOG_BY_USER: (userId: number) => `/progress/users/${userId}/logs`,
    LOG_BY_DATE: (userId: number) => `/progress/users/${userId}/logs/date`,
    GOALS: '/progress/goals',
    GOAL_BY_USER: (userId: number) => `/progress/users/${userId}/goal`,
    SUMMARY: (userId: number) => `/progress/users/${userId}/summary`,
  },

  HEALTH: '/health',
} as const;
