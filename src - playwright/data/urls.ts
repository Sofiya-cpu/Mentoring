import process from "process";

export const urls = {
  homePage: process.env.HOME_PAGE_URL,
  signInPage: "http://localhost:3000/user/login",
  dashboardPage: "http://localhost:3000/",
  registrationPage: process.env.REGISTRATION_PAGE_URL,
};
