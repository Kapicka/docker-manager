"use client";

import { Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import { useMemo, useState } from "react";
import { TableFilterBar, TableStatus } from "./shared-controls";
import { formatBytes, formatDate } from "../lib/formatters";
import type { ImageSummary } from "../lib/types";

type ImagesTableProps = {
  images: ImageSummary[];
  loading: boolean;
  onSelect: (id: string) => Promise<void>;
  selectedImageId: string | null;
};

export const ImagesTable = ({ images, loading, onSelect, selectedImageId }: ImagesTableProps) => {
  const [repositoryFilter, setRepositoryFilter] = useState("all");
  const [query, setQuery] = useState("");
  const repositoryOptions = useMemo(
    () => Array.from(new Set(images.map((image) => image.repository).filter(Boolean))).sort(),
    [images]
  );
  const filteredImages = useMemo(
    () =>
      images.filter((image) => {
        const normalizedQuery = query.trim().toLowerCase();
        const matchesRepository = repositoryFilter === "all" || image.repository === repositoryFilter;
        const matchesQuery =
          normalizedQuery.length === 0 ||
          [image.repository, image.tag, image.shortId, image.id].join(" ").toLowerCase().includes(normalizedQuery);

        return matchesRepository && matchesQuery;
      }),
    [images, query, repositoryFilter]
  );
  const hasActiveFilters = repositoryFilter !== "all" || query.trim().length > 0;

  if (loading) {
    return <TableStatus message="Loading images..." />;
  }

  if (images.length === 0) {
    return <TableStatus message="No images found." />;
  }

  return (
    <Box>
      <TableFilterBar
        hasActiveFilters={hasActiveFilters}
        onQueryChange={setQuery}
        onReset={() => {
          setRepositoryFilter("all");
          setQuery("");
        }}
        query={query}
        resultCount={filteredImages.length}
        searchLabel="Search images"
        selectFilters={[
          {
            allLabel: "All repositories",
            id: "image-repository",
            label: "Repository",
            minWidth: 200,
            onChange: setRepositoryFilter,
            options: repositoryOptions.map((repository) => ({ label: repository, value: repository })),
            value: repositoryFilter
          }
        ]}
        totalCount={images.length}
      />

      {filteredImages.length === 0 ? (
        <TableStatus message="No images match the current filters." />
      ) : (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Repository</TableCell>
                <TableCell>Tag</TableCell>
                <TableCell>Image ID</TableCell>
                <TableCell>Size</TableCell>
                <TableCell>Containers</TableCell>
                <TableCell>Created</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredImages.map((image) => (
                <TableRow
                  hover
                  key={image.id}
                  onClick={() => void onSelect(image.id)}
                  selected={selectedImageId === image.id}
                  sx={{ cursor: "pointer" }}
                >
                  <TableCell>{image.repository}</TableCell>
                  <TableCell>{image.tag}</TableCell>
                  <TableCell>{image.shortId}</TableCell>
                  <TableCell>{formatBytes(image.size)}</TableCell>
                  <TableCell>{image.containers}</TableCell>
                  <TableCell>{formatDate(image.created)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};
