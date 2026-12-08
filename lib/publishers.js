// Instagram (API Graph) : crée un conteneur média, puis le publie
export async function publishInstagram({ imageUrl, caption }) {
  const uid = process.env.INSTAGRAM_USER_ID;
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;

  const create = await fetch(`https://graph.facebook.com/v21.0/${uid}/media`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ image_url: imageUrl, caption, access_token: token }),
  });
  const c = await create.json();
  if (!create.ok || !c.id) throw new Error("Instagram (création) : " + JSON.stringify(c));

  const publish = await fetch(`https://graph.facebook.com/v21.0/${uid}/media_publish`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ creation_id: c.id, access_token: token }),
  });
  const p = await publish.json();
  if (!publish.ok || !p.id) throw new Error("Instagram (publication) : " + JSON.stringify(p));
  return { id: p.id };
}

// WordPress (API REST) : envoie l'image dans la médiathèque, puis crée l'article
export async function publishWordPress({ imageBase64, titre, texte }) {
  const base = process.env.WORDPRESS_URL.replace(/\/$/, "");
  const auth = "Basic " + Buffer.from(`${process.env.WORDPRESS_USER}:${process.env.WORDPRESS_APP_PASSWORD}`).toString("base64");

  const media = await fetch(`${base}/wp-json/wp/v2/media`, {
    method: "POST",
    headers: { Authorization: auth, "Content-Type": "image/jpeg", "Content-Disposition": 'attachment; filename="post.jpg"' },
    body: Buffer.from(imageBase64, "base64"),
  });
  const m = await media.json();
  if (!media.ok || !m.id) throw new Error("WordPress (image) : " + JSON.stringify(m));

  const post = await fetch(`${base}/wp-json/wp/v2/posts`, {
    method: "POST",
    headers: { Authorization: auth, "Content-Type": "application/json" },
    body: JSON.stringify({ title: titre, content: `<p>${texte}</p>`, status: "publish", featured_media: m.id }),
  });
  const p = await post.json();
  if (!post.ok || !p.id) throw new Error("WordPress (article) : " + JSON.stringify(p));
  return { id: p.id, url: p.link };
}
