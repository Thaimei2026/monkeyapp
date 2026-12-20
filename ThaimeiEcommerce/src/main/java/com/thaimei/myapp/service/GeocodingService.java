package com.thaimei.myapp.service;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import com.thaimei.myapp.dto.AddressResult;
import com.thaimei.myapp.dto.Coordinates;
import com.thaimei.myapp.error.ResourceNotFoundException;
import com.fasterxml.jackson.databind.JsonNode;

@Service 
public class GeocodingService {
    private final RestClient restClient = RestClient.builder()
    // defaultHeader adds a header that gets attached to every request this client sends.
    .defaultHeader("User-Agent", "ThaimeiEcommerce/1.0(dibapout@gmail.com)")
    .build();

    public AddressResult reverseGeocode(double lat, double lon) {
        // this is the URL for the Nominatim API, which is a free geocoding service provided by OpenStreetMap. The URL includes the latitude and longitude parameters, as well as the format and address details parameters.
        String url = "https://nominatim.openstreetmap.org/reverse"
        + "?format=jsonv2&addressdetails=1&lat="
         + lat + "&lon=" + lon;
        // this sends a request then checks whether the reply is usable.
        // get(): make a GET request
        // uri(url): to the url built earlier.
        // retrieve(): send it and receive Nominatim's response.
        //body(JsonNode.class): convert the reply(JSON text) into a JsonNode, an object you can read fields from without writing your own class.
         JsonNode response = restClient.get().uri(url).retrieve().body(JsonNode.class);

         if (response ==  null || response.has("error")) {
            throw new ResourceAccessException("Couldn't find an address for this location. Please enter it manually.");
         }
         // path(): a method on JsonNode that goes into the JSON and returns whatever is stored under that key.
         // why the long chain of path() calls? Because the Nominatim API returns different fields for different types of locations. For example, a city might be stored under "city", but a town might be stored under "town", and a village might be stored under "village". So we check each one in turn, and if none of them exist, we return null.
         // asText(): converts a JsonNode into a plain Java String.
         // path("city") gives you a JsonNode , which is a JSON value wrapped in Jackson's object. you can't use it as a normal String yet. asText() unwraps it)
         JsonNode a = response.path("address");
         String city = a.path("city").asText(a.path("town").asText(a.path("village").asText(a.path("suburb").asText(null))));

        return new AddressResult(response.path("display_name").asText(), city,
        a.path("state").asText(null),
        a.path("postcode").asText(null));
    }

    public Coordinates forwardGeocode(String address) {
        JsonNode response = restClient.get()
            .uri("https://nominatim.openstreetmap.org/search?q={q}&format=jsonv2&limit=1&countrycodes=in", address)
            .retrieve()
            .body(JsonNode.class);

        if (response == null || !response.isArray() || response.isEmpty()) {
            throw new ResourceNotFoundException("Couldn't locate this address. Please check it.");
        }
        // for a text search Nominatim can return several candidates locations, because one text can match more than one place.
        // Usually Nominatim ranks results by how well they match the text, so the first one is its best so the get(0).
        JsonNode first = response.get(0);
        return new Coordinates(first.path("lat").asDouble(), first.path("lon").asDouble());
    }

}
