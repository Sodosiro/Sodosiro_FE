// 브라우저에는 SecureStore가 없어 기존 웹 로그인과 같은 localStorage를 사용한다.
export const getItemAsync = async (key: string) => localStorage.getItem(key);
export const setItemAsync = async (key: string, value: string) =>
  localStorage.setItem(key, value);
export const deleteItemAsync = async (key: string) =>
  localStorage.removeItem(key);
