// Copyright The OpenTelemetry Authors
// SPDX-License-Identifier: Apache-2.0
package main

import (
	"context"
	"testing"
	"time"

	pb "github.com/opentelemetry/opentelemetry-demo/src/productcatalogservice/genproto/oteldemo"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
)

func TestReadCatalogFile(t *testing.T) {
	products := readCatalogFile()

	if len(products) == 0 {
		t.Fatal("readCatalogFile returned no products")
	}

	var found *pb.Product
	for _, product := range products {
		if product.Id == "OLJCESPC7Z" {
			found = product
			break
		}
	}

	if found == nil {
		t.Fatal("readCatalogFile did not return the known product")
	}
	if found.Name != "National Park Foundation Explorascope" {
		t.Errorf("known product name = %q, want %q", found.Name, "National Park Foundation Explorascope")
	}
}

func TestListProducts(t *testing.T) {
	service := &productCatalog{}
	response, err := service.ListProducts(context.Background(), &pb.Empty{})
	if err != nil {
		t.Fatalf("ListProducts returned an error: %v", err)
	}

	if len(response.Products) != len(catalog) {
		t.Fatalf("ListProducts returned %d products, want %d", len(response.Products), len(catalog))
	}
	for _, expected := range catalog {
		found := false
		for _, actual := range response.Products {
			if actual.Id == expected.Id {
				found = true
				break
			}
		}
		if !found {
			t.Errorf("ListProducts did not return product %q", expected.Id)
		}
	}
}

func TestGetProduct(t *testing.T) {
	service := &productCatalog{}

	product, err := service.GetProduct(context.Background(), &pb.GetProductRequest{Id: "OLJCESPC7Z"})
	if err != nil {
		t.Fatalf("GetProduct returned an error for a known product: %v", err)
	}
	if product.Name != "National Park Foundation Explorascope" {
		t.Errorf("GetProduct returned product %q, want %q", product.Name, "National Park Foundation Explorascope")
	}

	_, err = service.GetProduct(context.Background(), &pb.GetProductRequest{Id: "unknown-product"})
	if err == nil {
		t.Fatal("GetProduct returned no error for an unknown product")
	}
	if grpcStatus, ok := status.FromError(err); !ok {
		t.Fatal("GetProduct returned an error without a gRPC status")
	} else if code := grpcStatus.Code(); code != codes.NotFound {
		t.Errorf("GetProduct error code = %s, want %s", code, codes.NotFound)
	}
}

func TestSearchProducts(t *testing.T) {
	service := &productCatalog{}

	tests := []struct {
		name     string
		query    string
		expected int
	}{
		{name: "name match is case insensitive", query: "EXPLOrascope", expected: 1},
		{name: "description match is case insensitive", query: "MANUAL ALT-AZIMUTH", expected: 1},
		{name: "empty query returns all products", query: "", expected: len(catalog)},
		{name: "nonsense query returns no products", query: "not-a-real-product", expected: 0},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			response, err := service.SearchProducts(context.Background(), &pb.SearchProductsRequest{Query: test.query})
			if err != nil {
				t.Fatalf("SearchProducts returned an error: %v", err)
			}
			if len(response.Results) != test.expected {
				t.Errorf("SearchProducts returned %d results, want %d", len(response.Results), test.expected)
			}
		})
	}
}

func TestCheckProductFailure(t *testing.T) {
	if (&productCatalog{}).checkProductFailure(context.Background(), "OLJCESPC7Z") {
		t.Error("checkProductFailure returned true with no feature flag address")
	}
	if (&productCatalog{featureFlagSvcAddr: "127.0.0.1:1"}).checkProductFailure(context.Background(), "other-product") {
		t.Error("checkProductFailure returned true for a different product")
	}

	ctx, cancel := context.WithTimeout(context.Background(), 100*time.Millisecond)
	defer cancel()
	if (&productCatalog{featureFlagSvcAddr: "127.0.0.1:1"}).checkProductFailure(ctx, "OLJCESPC7Z") {
		t.Error("checkProductFailure returned true for an unreachable feature flag service")
	}
}
