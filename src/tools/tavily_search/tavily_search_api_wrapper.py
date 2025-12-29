# Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
# Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
# SPDX-License-Identifier: MIT

import json
import os
from typing import Dict, List, Optional

import aiohttp
import requests
from langchain_tavily._utilities import TAVILY_API_URL
from langchain_tavily.tavily_search import (
    TavilySearchAPIWrapper as OriginalTavilySearchAPIWrapper,
)
from pydantic import model_validator

from src.config import load_yaml_config
from src.tools.search_postprocessor import SearchResultPostProcessor


def get_search_config():
    config = load_yaml_config("conf.yaml")
    search_config = config.get("SEARCH_ENGINE", {})
    return search_config


class EnhancedTavilySearchAPIWrapper(OriginalTavilySearchAPIWrapper):
    @model_validator(mode="before")
    @classmethod
    def validate_environment(cls, values):  # type: ignore[override]
        """Allow constructing the wrapper without `TAVILY_API_KEY`.

        This keeps local/unit-test usage lightweight; actual API calls will still
        fail with a clear error if no key is configured.
        """
        if values is None:
            values = {}
        tavily_api_key = values.get("tavily_api_key") or os.getenv("TAVILY_API_KEY") or ""
        values["tavily_api_key"] = tavily_api_key
        return values

    def raw_results(
        self,
        query: str,
        max_results: Optional[int] = 5,
        search_depth: Optional[str] = "advanced",
        include_domains: Optional[List[str]] = None,
        exclude_domains: Optional[List[str]] = None,
        include_answer: Optional[bool] = False,
        include_raw_content: Optional[bool] = False,
        include_images: Optional[bool] = False,
        include_image_descriptions: Optional[bool] = False,
    ) -> Dict:
        if not self.tavily_api_key.get_secret_value():
            raise ValueError(
                "Did not find tavily_api_key, please add an environment variable "
                "`TAVILY_API_KEY` which contains it, or pass `tavily_api_key` as a "
                "named parameter."
            )
        params = {
            "api_key": self.tavily_api_key.get_secret_value(),
            "query": query,
            "max_results": max_results,
            "search_depth": search_depth,
            "include_domains": include_domains,
            "exclude_domains": exclude_domains,
            "include_answer": include_answer,
            "include_raw_content": include_raw_content,
            "include_images": include_images,
            "include_image_descriptions": include_image_descriptions,
        }
        response = requests.post(
            # type: ignore[arg-type]
            f"{TAVILY_API_URL}/search",
            json=params,
        )
        response.raise_for_status()
        return response.json()

    async def raw_results_async(
        self,
        query: str,
        max_results: Optional[int] = 5,
        search_depth: Optional[str] = "advanced",
        include_domains: Optional[List[str]] = None,
        exclude_domains: Optional[List[str]] = None,
        include_answer: Optional[bool] = False,
        include_raw_content: Optional[bool] = False,
        include_images: Optional[bool] = False,
        include_image_descriptions: Optional[bool] = False,
    ) -> Dict:
        """Get results from the Tavily Search API asynchronously."""
        if not self.tavily_api_key.get_secret_value():
            raise ValueError(
                "Did not find tavily_api_key, please add an environment variable "
                "`TAVILY_API_KEY` which contains it, or pass `tavily_api_key` as a "
                "named parameter."
            )
        params = {
            "api_key": self.tavily_api_key.get_secret_value(),
            "query": query,
            "max_results": max_results,
            "search_depth": search_depth,
            "include_domains": include_domains,
            "exclude_domains": exclude_domains,
            "include_answer": include_answer,
            "include_raw_content": include_raw_content,
            "include_images": include_images,
            "include_image_descriptions": include_image_descriptions,
        }
        async with aiohttp.ClientSession(trust_env=True) as session:
            async with session.post(f"{TAVILY_API_URL}/search", json=params) as res:
                if res.status == 200:
                    return json.loads(await res.text())
                raise Exception(f"Error {res.status}: {res.reason}")

    def clean_results_with_images(
        self, raw_results: Dict[str, List[Dict]]
    ) -> List[Dict]:
        """Clean results from Tavily Search API."""
        results = raw_results.get("results", [])
        clean_results = []
        for result in results:
            clean_result = {
                "type": "page",
                "title": result["title"],
                "url": result["url"],
                "content": result["content"],
                "score": result["score"],
            }
            if raw_content := result.get("raw_content"):
                clean_result["raw_content"] = raw_content
            clean_results.append(clean_result)
        images = raw_results.get("images") or []
        for image in images:
            if isinstance(image, str):
                clean_results.append({"type": "image_url", "image_url": {"url": image}})
                continue
            image_url = image.get("url")
            if not image_url:
                continue
            clean_result = {"type": "image_url", "image_url": {"url": image_url}}
            if description := image.get("description"):
                clean_result["image_description"] = description
            clean_results.append(clean_result)

        search_config = get_search_config()
        clean_results = SearchResultPostProcessor(
            min_score_threshold=search_config.get("min_score_threshold"),
            max_content_length_per_page=search_config.get(
                "max_content_length_per_page"
            ),
        ).process_results(clean_results)

        return clean_results
