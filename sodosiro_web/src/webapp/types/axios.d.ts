import "axios";

declare module "axios" {
  interface AxiosRequestConfig {
    /** 비로그인 상태에서 401이 와도 로그인 화면으로 보내지 않는다. */
    skipLogin?: boolean;
  }
}
