import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';
import zh from './messages/zh.json';
import en from './messages/en.json';

const messages: Record<string, any> = { zh, en };

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const locale = cookieStore.get('locale')?.value || 'zh';
  return {
    locale,
    messages: messages[locale] || zh,
  };
});
