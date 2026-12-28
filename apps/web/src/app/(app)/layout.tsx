import { AnnouncementBar } from "@/components/announcement-bar";
import { FooterNav } from "@/components/footer-nav";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SubscribePrompt } from "@/components/subscribe-prompt";

export const AppLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="bg-background relative flex min-h-svh flex-col">
    <AnnouncementBar />
    <SiteHeader />
    <main className="flex flex-1 flex-col">{children}</main>
    <SiteFooter>
      <FooterNav />
    </SiteFooter>
    <SubscribePrompt />
  </div>
);
export default AppLayout;
