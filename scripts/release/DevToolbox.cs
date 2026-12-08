using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;

// Built with the .NET Framework compiler included with Windows.
internal static class DevToolbox
{
    private const string Address = "http://127.0.0.1:8765/";
    private static readonly Dictionary<string, string> Mime = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
    {
        { ".html", "text/html; charset=utf-8" }, { ".js", "text/javascript; charset=utf-8" },
        { ".css", "text/css; charset=utf-8" }, { ".svg", "image/svg+xml" }, { ".woff2", "font/woff2" },
        { ".txt", "text/plain; charset=utf-8" }, { ".md", "text/plain; charset=utf-8" }
    };

    private static int Main(string[] args)
    {
        try
        {
            var root = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "web");
            if (!File.Exists(Path.Combine(root, "index.html")))
                throw new FileNotFoundException("Extract the whole ZIP before starting Dev Toolbox.");
            var files = new Dictionary<string, string>(StringComparer.Ordinal);
            foreach (var file in Directory.GetFiles(root, "*", SearchOption.AllDirectories))
                if (Mime.ContainsKey(Path.GetExtension(file)))
                    files.Add(file.Substring(root.Length).Replace('\\', '/'), file);
            var headers = new WebHeaderCollection();
            foreach (var line in File.ReadAllLines(Path.Combine(root, "_headers")))
            {
                int separator = line.IndexOf(':');
                if (separator > 0)
                    headers.Add(line.Substring(0, separator).Trim(), line.Substring(separator + 1).Trim());
            }
            using (var server = new HttpListener())
            {
                server.Prefixes.Add(Address);
                server.Start();
                Console.WriteLine("Dev Toolbox is running at {0}\nClose this window to stop.", Address);
                if (Array.IndexOf(args, "--no-browser") < 0)
                    try { Process.Start(new ProcessStartInfo(Address) { UseShellExecute = true }); }
                    catch (System.ComponentModel.Win32Exception) { Console.WriteLine("Open the address above in your browser."); }
                while (true)
                {
                    var context = server.GetContext();
                    try { Serve(context, files, headers); }
                    catch (HttpListenerException) { /* The browser may cancel a request. */ }
                    catch (IOException) { context.Response.Abort(); }
                }
            }
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(error.Message + "\nSee START-HERE.txt for the Python launch option.");
            if (Environment.UserInteractive && !Console.IsInputRedirected) Console.ReadLine();
            return 1;
        }
    }

    private static void Serve(HttpListenerContext context, Dictionary<string, string> files, WebHeaderCollection headers)
    {
        var response = context.Response;
        string method = context.Request.HttpMethod;
        string path = Uri.UnescapeDataString(context.Request.Url.AbsolutePath);
        string file;
        if (method != "GET" && method != "HEAD")
        {
            response.StatusCode = 405;
            response.Headers["Allow"] = "GET, HEAD";
        }
        else if (!files.TryGetValue(path == "/" ? "/index.html" : path, out file))
            response.StatusCode = 404;
        else
        {
            foreach (string key in headers.AllKeys) response.Headers[key] = headers[key];
            response.ContentType = Mime[Path.GetExtension(file)];
            using (var input = File.OpenRead(file))
            {
                response.ContentLength64 = input.Length;
                if (method == "GET") input.CopyTo(response.OutputStream);
            }
        }
        response.Close();
    }
}
