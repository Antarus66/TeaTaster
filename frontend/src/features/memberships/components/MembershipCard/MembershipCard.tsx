import { Heading, Landscape, Panel, Text } from '@/design-system';
import styles from '@/features/memberships/components/MembershipCard/MembershipCard.module.css';

export type MembershipCardProps = {
  title: string;
  plan: string;
  duration: string;
  benefits: readonly string[];
  fallback?: string;
};

export function MembershipCard({ title, plan, duration, benefits, fallback }: MembershipCardProps) {
  const benefitItems = benefits.map((benefit) => <li key={benefit}>{benefit}</li>);
  return (
    <Panel>
      <section className={styles.card} aria-label={title}>
        <Text>{title}</Text>
        <Heading size="card">{plan}</Heading>
        <Text>{duration}</Text>
        {benefits.length > 0 && <ul>{benefitItems}</ul>}
        {fallback && <Text>{fallback}</Text>}
        <Landscape scene="terraces" />
      </section>
    </Panel>
  );
}
