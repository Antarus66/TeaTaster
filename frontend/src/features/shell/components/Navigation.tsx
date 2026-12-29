import { SiteHeader } from '@/design-system/organisms/SiteHeader/SiteHeader';
import { LoginControls, useSession } from '@/features/account';
import LangControls from '@/features/shell/components/LangControls';
import navigationStyles from '@/design-system/styles/layout/navigation.module.css';

type Props = Omit<React.ComponentProps<typeof SiteHeader>, 'account' | 'session'>;
export function Navigation({ children, ...props }: Props) {
  const { user, failed, checking } = useSession();
  const session = user === undefined || failed || checking ? 'unknown' : user ? 'member' : 'guest';
  const currentPage = props.pathname === '/trash' ? '/' : props.pathname;
  const account = (navigate: React.MouseEventHandler<HTMLAnchorElement>) =>
    !checking && (
      <LoginControls
        className={'profile ' + navigationStyles.profile}
        currentPage={currentPage}
        nativeLinks={!props.link}
        onNavigateSettings={navigate}
      />
    );
  return (
    <SiteHeader {...props} session={session} account={account}>
      {children}
      <LangControls />
    </SiteHeader>
  );
}
