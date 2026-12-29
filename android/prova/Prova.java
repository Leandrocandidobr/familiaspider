package br.familia.spider;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Stream;

/**
 * Tries Atualiza on any computer, with a site and an app made up here:
 *   javac -d /tmp/prova app/src/main/java/br/familia/spider/Atualiza.java prova/Prova.java
 *   java -cp /tmp/prova br.familia.spider.Prova
 */
public final class Prova {
    static int certas, erradas;
    static void ve(boolean b, String o) { if (b) certas++; else { erradas++; System.out.println("ERRADO: " + o); } }

    /** The published site: files by name, and what goes wrong with it. */
    static final class Site {
        final Map<String, byte[]> tem = Collections.synchronizedMap(new HashMap<>());
        final List<String> pedidos = Collections.synchronizedList(new ArrayList<>());
        volatile String estraga = "", corta = "";
        volatile int falhas = 0;
        final HttpServer s;
        Site() throws IOException {
            s = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
            s.setExecutor(Executors.newFixedThreadPool(8, r -> { Thread t = new Thread(r); t.setDaemon(true); return t; }));
            s.createContext("/", this::responde);
            s.start();
        }
        String url() { return "http://127.0.0.1:" + s.getAddress().getPort() + "/jogo/"; }
        void responde(HttpExchange e) throws IOException {
            String c = e.getRequestURI().getPath().substring("/jogo/".length());
            pedidos.add(c);
            byte[] b = tem.get(c);
            try {
                if (falhas > 0 && !c.startsWith("versao")) { falhas--; e.sendResponseHeaders(500, -1); return; }
                if (b == null) { e.sendResponseHeaders(404, -1); return; }
                if (c.equals(estraga)) { b = b.clone(); b[b.length / 2] ^= 1; }
                e.sendResponseHeaders(200, b.length);
                if (c.equals(corta)) { e.getResponseBody().write(b, 0, b.length / 2); e.getResponseBody().flush(); return; }
                e.getResponseBody().write(b);
            } finally { e.close(); }
        }
        void publica(long numero, int casca, int precisa, Map<String, String> jogo) throws IOException {
            tem.clear();
            tem.putAll(monta(numero, casca, precisa, jogo));
        }
    }
    static byte[] b(String s) { return s.getBytes(StandardCharsets.UTF_8); }
    static Map<String, byte[]> monta(long numero, int casca, int precisa, Map<String, String> jogo) throws IOException {
        Map<String, byte[]> m = new HashMap<>();
        StringBuilder l = new StringBuilder();
        for (Map.Entry<String, String> e : jogo.entrySet()) {
            byte[] d = b(e.getValue());
            m.put(e.getKey(), d);
            l.append(Atualiza.soma(d)).append(' ').append(d.length).append(' ').append(e.getKey()).append('\n');
        }
        byte[] lista = b(l.toString());
        String nome = "versoes/" + Atualiza.soma(lista).substring(0, 16) + ".txt";
        m.put(nome, lista);
        m.put("versao.txt", b("familia 1\nnumero " + numero + "\ncasca " + casca + "\nprecisa " + precisa + "\nlista " + nome + " " + Atualiza.soma(lista) + " " + lista.length + "\n"));
        return m;
    }
    static Atualiza.Pacote pacote(Map<String, byte[]> m) {
        return c -> { byte[] d = m.get(c); if (d == null) throw new IOException("não veio: " + c); return new java.io.ByteArrayInputStream(d); };
    }
    static String le(Atualiza a, String c) {
        try (InputStream i = a.abre(c)) { if (i == null) return null; ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[4096]; for (int n; (n = i.read(b)) > 0; ) o.write(b, 0, n); return o.toString("UTF-8"); } catch (IOException e) { return null; }
    }
    static Map<String, String> jogo(String... p) { Map<String, String> m = new HashMap<>(); for (int i = 0; i < p.length; i += 2) m.put(p[i], p[i + 1]); return m; }
    static File pasta() throws IOException { File f = Files.createTempDirectory("prova").toFile(); f.deleteOnExit(); return new File(f, "atualiza"); }
    static int conta(File pasta, String sub) { String[] l = new File(pasta, sub).list(); return l == null ? 0 : l.length; }
    static boolean falha(Atualiza a) { try { a.baixa(null); return false; } catch (IOException e) { return true; } }

    public static void main(String[] args) throws Exception {
        if (args.length == 4 && args[0].equals("serve")) { serve(args); return; }
        Site site = new Site();
        Map<String, String> v1 = jogo("index.html", "um", "assets/a-1.js", "igual", "assets/b-1.js", "velho", "scene/x-0", "cena", "vazio.txt", "");
        Map<String, String> v2 = jogo("index.html", "dois", "assets/a-1.js", "igual", "assets/b-2.js", "novo", "scene/x-0", "cena", "outro/nome.js", "velho", "vazio.txt", "", "açaí doce.txt", "acento");
        Map<String, byte[]> no = monta(100, 2, 1, v1);

        // Nothing new.
        File p = pasta();
        site.publica(100, 2, 1, v1);
        Atualiza a = new Atualiza(p, pacote(no), site.url(), 2);
        a.escolhe();
        ve(a.numero() == 100 && !a.trocada(), "abre a que veio no app");
        ve(!a.procura(2000), "a mesma não é nova");
        ve("um".equals(le(a, "index.html")), "lê do app");

        // A new one: only what is missing is asked for, and nothing changes until the next opening.
        site.publica(200, 2, 1, v2);
        ve(a.procura(2000) && !a.pronta(), "acha a nova");
        site.pedidos.clear();
        final AtomicInteger avisos = new AtomicInteger();
        final long[] fim = new long[2];
        a.baixa((f, t) -> { avisos.incrementAndGet(); synchronized (fim) { fim[0] = Math.max(fim[0], f); fim[1] = t; } });
        List<String> pediu = new ArrayList<>(site.pedidos);
        ve(pediu.size() == 4 && pediu.contains("index.html") && pediu.contains("assets/b-2.js") && pediu.contains("açaí doce.txt") && !pediu.contains("outro/nome.js"), "baixa só o que falta: " + pediu);
        ve(avisos.get() > 0 && fim[0] == fim[1] && fim[1] == 4 + 4 + 6, "conta os bytes: " + fim[0] + "/" + fim[1]);
        ve(a.pronta() && "um".equals(le(a, "index.html")) && a.numero() == 100, "a página aberta não muda");
        ve(!a.procura(2000), "não acha de novo a que já está aqui");
        a.escolhe();
        ve(a.numero() == 200 && a.trocada() && "dois".equals(le(a, "index.html")) && "novo".equals(le(a, "assets/b-2.js")), "troca");
        ve("igual".equals(le(a, "assets/a-1.js")) && "cena".equals(le(a, "scene/x-0")) && "velho".equals(le(a, "outro/nome.js")) && "".equals(le(a, "vazio.txt")) && "acento".equals(le(a, "açaí doce.txt")), "o resto vem do app");
        ve(le(a, "assets/b-1.js") == null && le(a, "não há") == null, "o que saiu não existe mais");
        a.confirma();

        // Closed and opened: still the new one, with no network at all.
        a = new Atualiza(p, pacote(no), "http://127.0.0.1:1/", 2);
        a.escolhe();
        ve(a.numero() == 200 && "dois".equals(le(a, "index.html")), "continua na nova, sem internet");
        boolean caiu = false;
        try { a.procura(500); } catch (IOException e) { caiu = true; }
        ve(caiu, "sem internet, avisa");

        // One that never says it runs: a few openings, then back, and never again.
        a = new Atualiza(p, pacote(no), site.url(), 2);
        a.escolhe(); a.confirma();
        site.publica(300, 2, 1, jogo("index.html", "quebrada"));
        ve(a.procura(2000), "acha a quebrada"); a.baixa(null);
        for (int i = 0; i < 3; i++) { a = new Atualiza(p, pacote(no), site.url(), 2); a.escolhe(); ve(a.numero() == 300, "tenta " + i); }
        a = new Atualiza(p, pacote(no), site.url(), 2); a.escolhe();
        ve(a.numero() == 200 && "dois".equals(le(a, "index.html")), "volta para a que rodava: " + a.numero());
        ve(!a.procura(2000), "não tenta a quebrada outra vez");
        a.confirma();
        // One whose page begins and then fails is given up too.
        site.publica(350, 2, 1, jogo("index.html", "falha"));
        a.procura(2000); a.baixa(null);
        for (int i = 0; i < 3; i++) { a = new Atualiza(p, pacote(no), site.url(), 2); a.escolhe(); ve(a.numero() == 350, "tenta a que falha " + i); a.perdoa(); a.falhou(); }
        a = new Atualiza(p, pacote(no), site.url(), 2); a.escolhe();
        ve(a.numero() == 200 && !a.procura(2000), "desiste da que falha");
        // Leaving it while it loads does not count against it.
        site.publica(400, 2, 1, jogo("index.html", "quatro"));
        ve(a.procura(2000), "acha a seguinte"); a.baixa(null);
        for (int i = 0; i < 9; i++) { a = new Atualiza(p, pacote(no), site.url(), 2); a.escolhe(); ve(a.numero() == 400, "sair cedo não conta " + i); a.perdoa(); }
        a = new Atualiza(p, pacote(no), site.url(), 2); a.escolhe(); a.confirma();
        ve(conta(p, "blocos") == 1 && conta(p, "listas") == 1, "guarda só o que usa: " + conta(p, "blocos") + " " + conta(p, "listas"));

        // Damage on the way, and a line cut half way.
        site.publica(500, 2, 1, jogo("index.html", "cinco", "assets/g.js", "arquivo grande o bastante", "assets/h.js", "outro arquivo daqueles"));
        site.estraga = "assets/g.js";
        ve(a.procura(2000) && falha(a) && !a.pronta(), "estragado não entra");
        site.estraga = ""; site.corta = "assets/g.js";
        ve(falha(a) && !a.pronta(), "cortado não entra");
        site.corta = "";
        site.pedidos.clear();
        a.baixa(null);
        ve(a.pronta() && !site.pedidos.contains("assets/h.js"), "continua de onde parou: " + site.pedidos);
        // A server that fails now and then is asked again.
        a.escolhe(); a.confirma();
        site.publica(550, 2, 1, jogo("index.html", "cinco e meio", "assets/i.js", "mais um"));
        site.falhas = 0; ve(a.procura(2000), "acha"); site.falhas = 1;
        boolean lista = falha(a); ve(lista, "a lista que falha fica para depois"); site.falhas = 0; a.baixa(null);
        ve(a.pronta(), "e depois vem");

        // A file lost here: back to the app's own, and the version is fetched again.
        a.escolhe(); a.confirma();
        for (File f : new File(p, "blocos").listFiles()) f.delete();
        a = new Atualiza(p, pacote(no), site.url(), 2); a.escolhe();
        ve(a.numero() == 100 && "um".equals(le(a, "index.html")), "sem os arquivos, a do app");
        ve(a.procura(2000), "e baixa de novo"); a.baixa(null); a.escolhe();
        ve(a.numero() == 550 && "mais um".equals(le(a, "assets/i.js")), "de volta à nova"); a.confirma();

        // One that does not run because a file of it went bad here: the file
        // goes and the version may come again.
        site.publica(560, 2, 1, jogo("index.html", "cinco e sessenta", "assets/j.js", "inteiro"));
        ve(a.procura(2000), "acha a 560"); a.baixa(null);
        Files.write(new File(new File(p, "blocos"), Atualiza.soma(b("inteiro"))).toPath(), b("estraga"));
        for (int i = 0; i < 4; i++) { a = new Atualiza(p, pacote(no), site.url(), 2); a.escolhe(); }
        ve(a.numero() == 550 && a.procura(2000), "arquivo estragado aqui: volta, e a versão pode vir de novo");
        site.pedidos.clear(); a.baixa(null); a.escolhe(); a.confirma();
        ve(a.numero() == 560 && "inteiro".equals(le(a, "assets/j.js")) && !site.pedidos.contains("index.html"), "só o arquivo estragado é pedido: " + site.pedidos);
        site.publica(570, 2, 1, jogo("index.html", "cinco e setenta")); a.procura(2000); a.baixa(null); a.escolhe(); a.confirma();

        // The state file cut half way by a dead battery.
        Files.write(new File(p, "estado").toPath(), b("ativa=5"));
        a = new Atualiza(p, pacote(no), site.url(), 2); a.escolhe();
        ve(a.numero() == 100, "estado estragado: a do app"); ve(a.procura(2000), "e acha a nova");
        a.baixa(null); a.escolhe(); a.confirma(); ve(a.numero() == 570, "e troca");

        // A newer app installed over it: its own version, and the old files go.
        Map<String, byte[]> no6 = monta(600, 3, 1, jogo("index.html", "seis"));
        a = new Atualiza(p, pacote(no6), site.url(), 3); a.escolhe();
        ve(a.numero() == 600 && "seis".equals(le(a, "index.html")) && conta(p, "blocos") == 0, "app instalado por cima: " + a.numero() + " " + conta(p, "blocos"));
        ve(!a.procura(2000), "e a mais velha do site não volta");

        // A later app is told of; a game that needs it is not fetched by the older one.
        site.publica(700, 4, 1, jogo("index.html", "sete"));
        ve(a.procura(2000) && a.appNovo(), "app novo, mas o jogo serve neste");
        site.publica(800, 4, 4, jogo("index.html", "oito"));
        ve(!a.procura(2000) && a.appNovo(), "jogo que precisa do app novo não vem");

        // Lists that would write outside the folder, or that lie, are refused.
        for (String mau : new String[] {"../fora.js", "/raiz.js", "a\\b.js", "c:d.js"}) {
            boolean recusou = false;
            try { Atualiza.pecas(b(Atualiza.soma(b("x")) + " 1 " + mau + "\n")); } catch (IOException e) { recusou = true; }
            ve(recusou, "recusa " + mau);
        }
        site.publica(900, 3, 1, jogo("index.html", "nove"));
        site.tem.put("versao.txt", b(new String(site.tem.get("versao.txt"), StandardCharsets.UTF_8).replaceAll("txt [0-9a-f]{64}", "txt " + Atualiza.soma(b("mentira")))));
        ve(a.procura(2000) && falha(a) && !a.pronta(), "lista que não confere");
        site.tem.put("versao.txt", b("<html>Entre na rede do hotel</html>"));
        caiu = false; try { a.procura(2000); } catch (IOException e) { caiu = true; }
        ve(caiu, "página de rede de hotel não é versão");

        // An app made without a list: any published version is later.
        site.publica(1000, 2, 1, v2);
        a = new Atualiza(pasta(), pacote(new HashMap<>()), site.url(), 2); a.escolhe();
        ve(a.numero() == 0 && a.procura(2000), "app sem lista"); a.baixa(null); a.escolhe();
        ve("dois".equals(le(a, "index.html")) && "cena".equals(le(a, "scene/x-0")), "baixa tudo");
        ve("text/javascript".equals(Atualiza.tipo("assets/index-aB_1.js")) && "text/html".equals(Atualiza.tipo("index.html")) && "application/octet-stream".equals(Atualiza.tipo("scene/8fbdcf8cc59717d3-0")) && "image/webp".equals(Atualiza.tipo("a.b/c.WEBP")), "tipos");

        System.out.println(certas + " certas, " + erradas + " erradas");
        System.exit(erradas > 0 ? 1 : 0);
    }

    /**
     * serve APP SITE PORTA : what the phone's page would be given. The app is
     * the folder APP, the site is at the address SITE. /jogo/… are the files
     * of the version in use; /casa/… stand for the page's calls to the app.
     */
    static void serve(String[] args) throws Exception {
        final Path app = Path.of(args[1]);
        final Atualiza a = new Atualiza(pasta(), c -> { File f = app.resolve(c).toFile(); if (!f.isFile()) throw new IOException(c); return new FileInputStream(f); }, args[2], 2);
        a.escolhe();
        HttpServer s = HttpServer.create(new InetSocketAddress("127.0.0.1", Integer.parseInt(args[3])), 0);
        s.setExecutor(Executors.newFixedThreadPool(8));
        s.createContext("/jogo/", e -> {
            String c = java.net.URLDecoder.decode(e.getRequestURI().getRawPath().substring(6), "UTF-8");
            try (InputStream i = abreOuNada(a, c)) {
                if (i == null) { e.sendResponseHeaders(404, -1); return; }
                byte[] d = i.readAllBytes();
                e.getResponseHeaders().set("Content-Type", Atualiza.tipo(c));
                e.sendResponseHeaders(200, d.length == 0 ? -1 : d.length);
                if (d.length > 0) e.getResponseBody().write(d);
            } finally { e.close(); }
        });
        s.createContext("/casa/", e -> {
            String c = e.getRequestURI().getPath().substring(6), r;
            long t = System.nanoTime();
            final long[] n = new long[1];
            try {
                switch (c) {
                    case "procura": r = String.valueOf(a.procura(4000)); break;
                    case "baixa": a.baixa((f, total) -> n[0] = total); r = a.pronta() + " bytes " + n[0]; break;
                    case "troca": a.escolhe(); r = String.valueOf(a.numero()); break;
                    case "confirma": a.confirma(); r = "ok"; break;
                    default: r = a.numero() + " trocada " + a.trocada() + " pronta " + a.pronta();
                }
            } catch (IOException x) { r = "erro " + x; }
            byte[] d = b(r + " (" + (System.nanoTime() - t) / 1000000 + " ms)\n");
            e.sendResponseHeaders(200, d.length); e.getResponseBody().write(d); e.close();
        });
        s.start();
        System.out.println("pronto " + a.numero());
    }
    static InputStream abreOuNada(Atualiza a, String c) { try { return a.abre(c); } catch (IOException e) { return null; } }
}
