package br.familia.spider;

import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Properties;
import java.util.Set;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Keeps the game inside the app the same as the published one, so that nobody
 * installs the app again when something changes in the game.
 *
 * Each published version says its number in versao.txt, and in a list every
 * file it is made of, with its size and SHA-256 (scripts/versao.mjs writes
 * both). The app brings a whole version with it. When the site has a later
 * one, only the files this phone does not have are fetched, each is checked
 * against the list, and only when all are here does the game change over, all
 * at once, the next time its page opens. The page keeps its address, so what
 * it has saved stays.
 *
 * A version whose page fails to open (falhou), or never even begins to
 * (perdoa), a few times over is given up and the one before it comes back; it
 * is not tried again. Once it has run (confirma) it is trusted.
 *
 * No Android class is used here: android/prova tries it on any computer.
 */
final class Atualiza {
    /** The files that came inside the app. */
    interface Pacote { InputStream abre(String caminho) throws IOException; }
    interface Conta { void feito(long bytes, long total); }

    /** One file of a version. */
    static final class Peca {
        final String soma, caminho;
        final long tamanho;
        Peca(String soma, long tamanho, String caminho) { this.soma = soma; this.tamanho = tamanho; this.caminho = caminho; }
    }

    /** What versao.txt says. */
    static final class Versao {
        long numero, tamanhoDaLista;
        int casca = 1, precisa = 1;
        String lista = "", soma = "";
    }

    private static final int TENTATIVAS = 3, LINHAS = 4, VEZES = 3;
    private static final long FOLGA = 24L << 20;

    private final File pasta, blocos, listas, estado;
    private final Pacote pacote;
    private final String site;
    private final int casca;

    private final Versao minha;
    private final Map<String, Peca> trazidas;
    private final Map<String, String> porSoma = new HashMap<>();
    // The version the page is made of now: null for the one the app brought.
    private volatile Map<String, Peca> servida;
    private volatile long numero;
    private volatile Versao achada;
    private final AtomicBoolean baixando = new AtomicBoolean();

    /** `site` ends with a slash; `casca` is the number of this app's own code. */
    Atualiza(File pasta, Pacote pacote, String site, int casca) {
        this.pasta = pasta;
        this.pacote = pacote;
        this.site = site;
        this.casca = casca;
        blocos = new File(pasta, "blocos");
        listas = new File(pasta, "listas");
        estado = new File(pasta, "estado");
        Versao v = new Versao();
        Map<String, Peca> t = new HashMap<>();
        try {
            v = versao(tudo(pacote.abre("versao.txt"), 1 << 16));
            t = pecas(tudo(pacote.abre(v.lista), 8 << 20));
        } catch (IOException | RuntimeException sem) { /* An app built without them: any published version is later. */ }
        minha = v;
        trazidas = t;
        for (Peca p : t.values()) porSoma.put(p.soma, p.caminho);
        numero = minha.numero;
    }

    long numero() { return numero; }
    /** The number of the version the site was last found to have; 0 while it has not answered. */
    long achada() { Versao v = achada; return v == null ? 0 : v.numero; }
    /** Whether the version in use came by itself, and not inside the app. */
    boolean trocada() { return servida != null; }
    /** Whether a later version is here, whole, waiting for the page to open again. */
    boolean pronta() { return num(le(), "pronta") > numero; }
    /** Whether the site has a later app than this one, to be installed by hand. */
    boolean appNovo() { Versao v = achada; return v != null && v.casca > casca; }

    // --- Which version to open ------------------------------------------------

    /**
     * To be called before each time the page opens: takes the latest whole
     * version, or goes back from one that did not run.
     */
    synchronized void escolhe() {
        Properties e = le();
        long ativa = num(e, "ativa"), pronta = num(e, "pronta");
        if (pronta > Math.max(ativa, minha.numero) && lista(pronta) != null) {
            e.setProperty("anterior", String.valueOf(ativa));
            e.setProperty("ativa", String.valueOf(ativa = pronta));
            e.setProperty("tentativas", "0");
            e.remove("confirmada");
        }
        if (pronta <= ativa) e.remove("pronta");
        // An app installed since, with a later version inside: that one.
        if (ativa <= minha.numero) { volta(e, 0); if (ativa > 0) arruma(); return; }
        if (e.getProperty("confirmada") == null) {
            int n = (int) num(e, "tentativas");
            if (n >= TENTATIVAS) {
                // Damaged here, it may be fetched again; whole, it is the
                // version itself that does not run.
                if (inteira(ativa)) e.setProperty("ruins", (e.getProperty("ruins", "") + " " + ativa).trim());
                long anterior = num(e, "anterior");
                volta(e, anterior > minha.numero && lista(anterior) != null ? anterior : 0);
                return;
            }
            e.setProperty("tentativas", String.valueOf(n + 1));
        }
        Map<String, Peca> l = lista(ativa);
        if (l == null || !presente(l)) { volta(e, 0); return; }
        guarda(e);
        servida = l;
        numero = ativa;
    }

    /** To version `ativa`, known to run, or to the app's own (0). */
    private void volta(Properties e, long ativa) {
        Map<String, Peca> l = ativa > 0 ? lista(ativa) : null;
        if (l != null && !presente(l)) l = null;
        if (l == null) { e.remove("ativa"); e.remove("confirmada"); } else { e.setProperty("ativa", String.valueOf(ativa)); e.setProperty("confirmada", "sim"); }
        e.remove("anterior");
        e.remove("tentativas");
        guarda(e);
        servida = l;
        numero = l == null ? minha.numero : ativa;
    }

    /** The page is up and running: this version stays, and what only older ones used goes. */
    synchronized void confirma() {
        Properties e = le();
        if (servida == null || num(e, "ativa") != numero || e.getProperty("confirmada") != null) return;
        e.setProperty("confirmada", "sim");
        e.remove("anterior");
        e.remove("tentativas");
        guarda(e);
        arruma();
    }

    /** The page has begun: this opening, counted against the version until now, is not. */
    void perdoa() { conta(-1); }
    /** The page began and could not go on. */
    void falhou() { conta(1); }
    private synchronized void conta(int mais) {
        Properties e = le();
        if (servida == null || num(e, "ativa") != numero || e.getProperty("confirmada") != null) return;
        e.setProperty("tentativas", String.valueOf(Math.max(0, num(e, "tentativas") + mais)));
        guarda(e);
    }

    // --- The files of the version in use ----------------------------------------

    /** A file of the version in use, or null where it has none by that name. */
    InputStream abre(String caminho) throws IOException {
        Map<String, Peca> l = servida;
        if (l == null) return pacote.abre(caminho);
        Peca p = l.get(caminho);
        if (p == null) return null;
        File f = new File(blocos, p.soma);
        if (f.isFile()) return new FileInputStream(f);
        String aqui = porSoma.get(p.soma);
        return aqui == null ? null : pacote.abre(aqui);
    }

    // --- A later version ----------------------------------------------------------

    /** Asks the site. True when it has a later version than this one that this app can run. */
    boolean procura(int espera) throws IOException {
        Versao v = versao(pede(site + "versao.txt?t=" + System.currentTimeMillis(), espera, 1 << 16));
        achada = v;
        return v.numero > Math.max(numero, num(le(), "pronta")) && v.precisa <= casca && !ruim(v.numero);
    }

    /**
     * Fetches what is missing of the version found. Whole and checked, it is
     * ready for escolhe(). What was fetched is kept if it stops half way.
     */
    void baixa(Conta conta) throws IOException {
        Versao v = achada;
        if (v == null || !baixando.compareAndSet(false, true)) return;
        try {
            byte[] texto = pede(site + limpo(v.lista) + "?v=" + v.numero, 15000, 8 << 20);
            if (!soma(texto).equals(v.soma)) throw new IOException("lista");
            Map<String, Peca> l = pecas(texto);
            if (l.isEmpty()) throw new IOException("lista vazia");
            if (!blocos.isDirectory() && !blocos.mkdirs() || !listas.isDirectory() && !listas.mkdirs()) throw new IOException("pasta");
            Map<String, Peca> falta = new HashMap<>();
            for (Peca p : l.values()) if (!tem(p)) falta.put(p.soma, p);
            long soma = 0;
            for (Peca p : falta.values()) soma += p.tamanho;
            final long total = soma;
            if (pasta.getUsableSpace() < total + FOLGA) throw new IOException("sem espaço");
            final AtomicLong feito = new AtomicLong();
            if (conta != null) conta.feito(0, total);
            ExecutorService linhas = Executors.newFixedThreadPool(LINHAS);
            try {
                List<Future<?>> todas = new ArrayList<>();
                for (final Peca p : falta.values()) todas.add(linhas.submit(() -> { busca(p, feito, total, conta); return null; }));
                for (Future<?> f : todas) f.get();
            } catch (ExecutionException e) {
                throw e.getCause() instanceof IOException ? (IOException) e.getCause() : new IOException(e.getCause());
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new IOException(e);
            } finally {
                linhas.shutdownNow();
            }
            escreve(new File(listas, v.numero + ".txt"), texto);
            synchronized (this) {
                Properties e = le();
                e.setProperty("pronta", String.valueOf(v.numero));
                guarda(e);
            }
        } finally {
            baixando.set(false);
        }
    }

    private void busca(Peca p, AtomicLong feito, long total, Conta conta) throws IOException {
        IOException ultimo = null;
        for (int vez = 0; vez < VEZES; vez++) {
            if (vez > 0) try { Thread.sleep(600L * vez); } catch (InterruptedException e) { throw new IOException(e); }
            long meu = 0;
            File parte = new File(blocos, p.soma + ".parte");
            HttpURLConnection c = liga(site + codigo(p.caminho) + "?v=" + p.soma.substring(0, 12) + (vez > 0 ? "-" + vez : ""), 12000);
            try (InputStream de = resposta(c); FileOutputStream para = new FileOutputStream(parte)) {
                MessageDigest d = sha();
                byte[] b = new byte[1 << 15];
                for (int n; (n = de.read(b)) > 0; ) {
                    if (meu + n > p.tamanho) throw new IOException("maior: " + p.caminho);
                    para.write(b, 0, n);
                    d.update(b, 0, n);
                    meu += n;
                    long f = feito.addAndGet(n);
                    if (conta != null) conta.feito(f, total);
                }
                if (meu != p.tamanho || !hexa(d.digest()).equals(p.soma)) throw new IOException("diferente: " + p.caminho);
                para.getFD().sync();
            } catch (IOException e) {
                feito.addAndGet(-meu);
                ultimo = e;
                parte.delete();
                if (Thread.currentThread().isInterrupted()) throw e;
                continue;
            } finally {
                c.disconnect();
            }
            if (!parte.renameTo(new File(blocos, p.soma))) throw new IOException("guardar: " + p.caminho);
            return;
        }
        throw ultimo;
    }

    // --- What is kept -----------------------------------------------------------------

    private boolean tem(Peca p) {
        return porSoma.containsKey(p.soma) || new File(blocos, p.soma).length() == p.tamanho && p.tamanho > 0 || p.tamanho == 0 && new File(blocos, p.soma).isFile();
    }
    private boolean presente(Map<String, Peca> l) {
        for (Peca p : l.values()) if (!tem(p)) return false;
        return true;
    }
    /** Every file of a version read and checked; the damaged ones go. */
    private boolean inteira(long n) {
        Map<String, Peca> l = lista(n);
        if (l == null) return false;
        boolean boa = true;
        for (Peca p : l.values()) {
            File f = new File(blocos, p.soma);
            if (porSoma.containsKey(p.soma) && !f.isFile()) continue;
            try (InputStream i = new FileInputStream(f)) {
                MessageDigest d = sha();
                byte[] b = new byte[1 << 15];
                for (int k; (k = i.read(b)) > 0; ) d.update(b, 0, k);
                if (hexa(d.digest()).equals(p.soma)) continue;
            } catch (IOException e) { /* Not there, or not to be read. */ }
            f.delete();
            boa = false;
        }
        return boa;
    }
    /** Files no version kept here uses are deleted, unless a new one is on its way in. */
    private void arruma() {
        if (!baixando.compareAndSet(false, true)) return;
        try { limpa(); } finally { baixando.set(false); }
    }
    private void limpa() {
        Properties e = le();
        Set<String> usadas = new HashSet<>(), nomes = new HashSet<>();
        for (String k : new String[] {"ativa", "pronta", "anterior"}) {
            long n = num(e, k);
            Map<String, Peca> l = n > 0 ? lista(n) : null;
            if (l == null) continue;
            nomes.add(n + ".txt");
            for (Peca p : l.values()) usadas.add(p.soma);
        }
        apaga(listas, nomes);
        apaga(blocos, usadas);
    }
    private static void apaga(File onde, Set<String> menos) {
        File[] f = onde.listFiles();
        if (f != null) for (File x : f) if (!menos.contains(x.getName())) x.delete();
    }
    private boolean ruim(long n) {
        for (String s : le().getProperty("ruins", "").split(" ")) if (s.equals(String.valueOf(n))) return true;
        return false;
    }
    private Map<String, Peca> lista(long n) {
        try (InputStream i = new FileInputStream(new File(listas, n + ".txt"))) {
            Map<String, Peca> l = pecas(tudo(i, 8 << 20));
            return l.isEmpty() ? null : l;
        } catch (IOException | RuntimeException e) { return null; }
    }

    private synchronized Properties le() {
        Properties p = new Properties();
        try (InputStream i = new FileInputStream(estado)) { p.load(i); } catch (IOException | RuntimeException e) { p.clear(); }
        return p;
    }
    private synchronized void guarda(Properties p) {
        try {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            p.store(o, null);
            if (!pasta.isDirectory()) pasta.mkdirs();
            escreve(estado, o.toByteArray());
        } catch (IOException e) { /* Kept for this run only. */ }
    }
    private static long num(Properties p, String k) {
        try { return Long.parseLong(p.getProperty(k, "0")); } catch (NumberFormatException e) { return 0; }
    }

    // --- Reading and fetching --------------------------------------------------------------

    static Versao versao(byte[] texto) throws IOException {
        Versao v = new Versao();
        String[] linhas = new String(texto, StandardCharsets.UTF_8).split("\n");
        if (!linhas[0].trim().equals("familia 1")) throw new IOException("versao.txt");
        for (String l : linhas) {
            String[] p = l.trim().split(" ");
            if (p[0].equals("numero")) v.numero = Long.parseLong(p[1]);
            else if (p[0].equals("casca")) v.casca = Integer.parseInt(p[1]);
            else if (p[0].equals("precisa")) v.precisa = Integer.parseInt(p[1]);
            else if (p[0].equals("lista")) { v.lista = p[1]; v.soma = p[2]; v.tamanhoDaLista = Long.parseLong(p[3]); }
        }
        if (v.numero <= 0 || v.lista.isEmpty()) throw new IOException("versao.txt");
        return v;
    }
    static Map<String, Peca> pecas(byte[] texto) throws IOException {
        Map<String, Peca> l = new HashMap<>();
        BufferedReader r = new BufferedReader(new InputStreamReader(new ByteArrayInputStream(texto), StandardCharsets.UTF_8));
        for (String s; (s = r.readLine()) != null; ) {
            if (s.isEmpty()) continue;
            int a = s.indexOf(' '), b = s.indexOf(' ', a + 1);
            if (a != 64 || b < 0) throw new IOException("lista");
            String c = limpo(s.substring(b + 1));
            l.put(c, new Peca(s.substring(0, a), Long.parseLong(s.substring(a + 1, b)), c));
        }
        return l;
    }
    /** A path that stays inside the game's folder. */
    private static String limpo(String c) throws IOException {
        if (c.isEmpty() || c.startsWith("/") || c.contains("..") || c.contains("\\") || c.contains(":")) throw new IOException("caminho");
        return c;
    }
    private static String codigo(String caminho) {
        StringBuilder s = new StringBuilder();
        for (byte b : caminho.getBytes(StandardCharsets.UTF_8)) {
            char c = (char) (b & 255);
            if (c >= 'a' && c <= 'z' || c >= 'A' && c <= 'Z' || c >= '0' && c <= '9' || "-_.~/".indexOf(c) >= 0) s.append(c);
            else s.append(String.format("%%%02X", (int) c));
        }
        return s.toString();
    }
    private static HttpURLConnection liga(String url, int espera) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(espera);
        c.setReadTimeout(espera);
        c.setUseCaches(false);
        return c;
    }
    private static InputStream resposta(HttpURLConnection c) throws IOException {
        int r = c.getResponseCode();
        if (r != 200) throw new IOException("resposta " + r);
        return c.getInputStream();
    }
    private static byte[] pede(String url, int espera, int maximo) throws IOException {
        HttpURLConnection c = liga(url, espera);
        try { return tudo(resposta(c), maximo); } finally { c.disconnect(); }
    }
    private static byte[] tudo(InputStream de, int maximo) throws IOException {
        if (de == null) throw new IOException("nada");
        try (InputStream i = de) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[1 << 14];
            for (int n; (n = i.read(b)) > 0; ) {
                o.write(b, 0, n);
                if (o.size() > maximo) throw new IOException("grande demais");
            }
            return o.toByteArray();
        }
    }
    /** Whole or not at all: written beside, then put in place. */
    private static void escreve(File f, byte[] dados) throws IOException {
        File novo = new File(f.getPath() + ".novo");
        try (OutputStream o = new FileOutputStream(novo)) {
            o.write(dados);
            ((FileOutputStream) o).getFD().sync();
        }
        if (!novo.renameTo(f)) throw new IOException("guardar");
    }
    private static MessageDigest sha() throws IOException {
        try { return MessageDigest.getInstance("SHA-256"); } catch (NoSuchAlgorithmException e) { throw new IOException(e); }
    }
    /** What kind of file a path is, for the page. */
    static String tipo(String caminho) {
        String c = caminho.substring(caminho.lastIndexOf('/') + 1).toLowerCase(java.util.Locale.ROOT);
        switch (c.substring(c.lastIndexOf('.') + 1)) {
            case "html": return "text/html";
            case "js": case "mjs": return "text/javascript";
            case "css": return "text/css";
            case "json": case "webmanifest": case "map": return "application/json";
            case "txt": case "md": return "text/plain";
            case "wasm": return "application/wasm";
            case "webp": return "image/webp";
            case "png": return "image/png";
            case "jpg": case "jpeg": return "image/jpeg";
            case "gif": return "image/gif";
            case "avif": return "image/avif";
            case "svg": return "image/svg+xml";
            case "ico": return "image/x-icon";
            case "mp3": return "audio/mpeg";
            case "ogg": return "audio/ogg";
            case "m4a": return "audio/mp4";
            case "wav": return "audio/wav";
            case "mp4": return "video/mp4";
            case "webm": return "video/webm";
            case "woff2": return "font/woff2";
            case "woff": return "font/woff";
            case "ttf": return "font/ttf";
            default: return "application/octet-stream";
        }
    }
    static String soma(byte[] b) throws IOException { return hexa(sha().digest(b)); }
    private static String hexa(byte[] b) {
        StringBuilder s = new StringBuilder(64);
        for (byte x : b) s.append(Character.forDigit(x >> 4 & 15, 16)).append(Character.forDigit(x & 15, 16));
        return s.toString();
    }
}
