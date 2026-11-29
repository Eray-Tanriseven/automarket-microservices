import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

public class Health {

	public static void main(String[] args) throws Exception {
		int status = HttpClient.newHttpClient()
				.send(HttpRequest.newBuilder(URI.create(args[0])).GET().build(), HttpResponse.BodyHandlers.discarding())
				.statusCode();
		if (status >= 400) {
			System.exit(1);
		}
	}

}
