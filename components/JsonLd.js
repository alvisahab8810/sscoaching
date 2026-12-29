// One <script type="application/ld+json"> per schema block.
// next/head only reads plain tags, so call it as a function inside <Head>:
//   <Head>{jsonLd(organizationSchema(), "org")}</Head>
// "<" is escaped so text from the DB can never close the script tag.
export function jsonLd(data, id = "ld") {
  const list = (Array.isArray(data) ? data : [data]).filter(Boolean);
  return list.map((d, i) => (
    <script
      key={`${id}-${i}`}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, "\\u003c") }}
    />
  ));
}

export default jsonLd;
