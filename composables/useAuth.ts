type User = { id: number; name: string; email: string } | null;

export function useAuth() {
  const user = useState<User>("auth-user", () => null);
  const loading = useState("auth-loading", () => false);

  const fetchMe = async () => {
    try {
      loading.value = true;
      const me = await $fetch<User>("/api/auth/me");
      user.value = me;
    } finally {
      loading.value = false;
    }
  };

  const register = async (payload: { name: string; email: string; password: string }) => {
    const me = await $fetch<User>("/api/auth/register", {
      method: "POST",
      body: payload
    });
    user.value = me;
  };

  const login = async (payload: { email: string; password: string }) => {
    const me = await $fetch<User>("/api/auth/login", {
      method: "POST",
      body: payload
    });
    user.value = me;
  };

  const logout = async () => {
    await $fetch("/api/auth/logout", { method: "POST" });
    user.value = null;
  };

  return { user, loading, fetchMe, register, login, logout };
}
