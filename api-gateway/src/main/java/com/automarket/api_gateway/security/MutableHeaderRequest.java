package com.automarket.api_gateway.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;

import java.util.Collections;
import java.util.Enumeration;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

class MutableHeaderRequest extends HttpServletRequestWrapper {

	private final Map<String, String> customValues = new LinkedHashMap<>();
	private final Map<String, String> customNames = new LinkedHashMap<>();
	private final Set<String> removed = new HashSet<>();

	MutableHeaderRequest(HttpServletRequest request) {
		super(request);
	}

	void setHeader(String name, String value) {
		String key = name.toLowerCase(Locale.ROOT);
		removed.remove(key);
		customNames.put(key, name);
		customValues.put(key, value);
	}

	void removeHeader(String name) {
		String key = name.toLowerCase(Locale.ROOT);
		customNames.remove(key);
		customValues.remove(key);
		removed.add(key);
	}

	@Override
	public String getHeader(String name) {
		String key = name.toLowerCase(Locale.ROOT);
		if (customValues.containsKey(key)) {
			return customValues.get(key);
		}
		if (removed.contains(key)) {
			return null;
		}
		return super.getHeader(name);
	}

	@Override
	public Enumeration<String> getHeaders(String name) {
		String key = name.toLowerCase(Locale.ROOT);
		if (customValues.containsKey(key)) {
			return Collections.enumeration(List.of(customValues.get(key)));
		}
		if (removed.contains(key)) {
			return Collections.emptyEnumeration();
		}
		return super.getHeaders(name);
	}

	@Override
	public Enumeration<String> getHeaderNames() {
		Set<String> names = new LinkedHashSet<>();
		Enumeration<String> original = super.getHeaderNames();
		while (original.hasMoreElements()) {
			String name = original.nextElement();
			if (!removed.contains(name.toLowerCase(Locale.ROOT)) && !customValues.containsKey(name.toLowerCase(Locale.ROOT))) {
				names.add(name);
			}
		}
		names.addAll(customNames.values());
		return Collections.enumeration(names);
	}

}
