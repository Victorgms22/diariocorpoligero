import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { BottomNav } from "@/components/app/BottomNav";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/acceso" });
    const { data: active } = await supabase.rpc("is_active_buyer");
    if (!active) {
      await supabase.auth.signOut();
      throw redirect({ to: "/acceso", search: { inactivo: true } });
    }
    return { userId: data.user.id };
  },
  component: () => (
    <>
      <Outlet />
      <BottomNav />
    </>
  ),
});
