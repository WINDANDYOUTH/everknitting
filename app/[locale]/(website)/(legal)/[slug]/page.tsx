import { getLegalPost, getHeadings, getAllLegalPosts } from '@/lib/mdx';
import { MDXRemote } from 'next-mdx-remote/rsc';
import rehypeSlug from 'rehype-slug';
import { FileText, Hash } from 'lucide-react';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateStaticParams() {
  const posts = getAllLegalPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export default async function LegalPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  
  let post;
  try {
    post = getLegalPost(slug);
  } catch {
    notFound();
  }

  const { meta, content } = post;
  const headings = getHeadings(content);

  return (
    <div className="max-w-6xl mx-auto px-5 pt-24 sm:pt-32 pb-16 flex flex-col md:flex-row gap-12">
      {/* Sidebar Navigation */}
      <aside className="md:w-1/4 sticky top-24 h-fit hidden md:block">
        <h2 className="text-lg font-bold mb-4 uppercase tracking-wider text-gray-500">Navigation</h2>
        <nav className="space-y-1">
          {headings.map((heading) => (
            <a 
              key={heading.id} 
              href={`#${heading.id}`} 
              className="flex items-center gap-3 p-2 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors border-l-2 border-transparent hover:border-slate-300"
            >
              <Hash className="w-4 h-4 opacity-50" />
              <span className="truncate">{heading.text}</span>
            </a>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <article className="min-w-0 md:w-3/4">
        <header className="mb-7 border-b pb-6">
          <h1 className="text-4xl font-extrabold mb-4">{meta.title}</h1>
          <div className="flex items-center gap-4 text-muted-foreground font-medium text-sm">
            <span className="flex items-center gap-1.5">
               <FileText className="w-4 h-4" />
               Effective Date: {new Date(meta.updatedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>
        </header>

        {/* MDX Content Renderer */}
        <section className="leading-7 [overflow-wrap:anywhere] [&_h2]:scroll-mt-28 [&_h2]:mt-9 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mt-5 [&_h3]:font-semibold [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:mb-2 [&_a]:underline [&_a]:underline-offset-4 [&_dl]:my-5 [&_dl]:rounded-lg [&_dl]:border [&_dl]:bg-muted/40 [&_dl]:p-5 [&_dt]:text-sm [&_dt]:font-semibold [&_dd+dt]:mt-3">
          <MDXRemote 
            source={content} 
            options={{
              mdxOptions: {
                // rehype-slug adds stable heading anchors.
                rehypePlugins: [rehypeSlug],
              }
            }}
          />
        </section>
      </article>
    </div>
  );
}
