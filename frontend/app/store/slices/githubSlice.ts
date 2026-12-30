"use client";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { GitHubAPIResponse } from "../../types/github";


interface GitHubEntryState {
  data: GitHubAPIResponse | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

interface GitHubState {
  entries: Record<string, GitHubEntryState>;
}

const initialState: GitHubState = { entries: {} };

const emptyEntry: GitHubEntryState = { data: null, status: "idle", error: null };

export const fetchGitHubData = createAsyncThunk<GitHubAPIResponse, string>(
  "github/fetchData",
  async (login) => {
    const res = await fetch(`/api/github?login=${encodeURIComponent(login)}`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    const data: GitHubAPIResponse = await res.json();
    return data;
  }
);

const githubSlice = createSlice({
  name: "github",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchGitHubData.pending, (state, action) => {
        const login = action.meta.arg;
        state.entries[login] = { data: state.entries[login]?.data ?? null, status: "loading", error: null };
      })
      .addCase(fetchGitHubData.fulfilled, (state, action) => {
        state.entries[action.meta.arg] = { data: action.payload, status: "succeeded", error: null };
      })
      .addCase(fetchGitHubData.rejected, (state, action) => {
        state.entries[action.meta.arg] = {
          data: null,
          status: "failed",
          error: action.error.message ?? "Unknown error",
        };
      });
  },
});

export function selectGitHubEntry(state: { github: GitHubState }, login: string): GitHubEntryState {
  return state.github.entries[login] ?? emptyEntry;
}

export default githubSlice.reducer;
