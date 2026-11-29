{
  description = "web-sampler development environment";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-26.05";
    # Git hooks, run with prek. Not following our nixpkgs: it pins its own (nixpkgs-unstable), which has a
    # current prek (26.05's is 0.3.x) and is the combination upstream tests.
    git-hooks.url = "github:cachix/git-hooks.nix";
  };

  outputs =
    { nixpkgs, git-hooks, ... }:
    let
      systems = [
        "x86_64-linux"
        "aarch64-linux"
        "aarch64-darwin"
      ];
      forAllSystems = f: nixpkgs.lib.genAttrs systems (system: f system nixpkgs.legacyPackages.${system});

      # Not exposed as a flake check: the Prettier hook needs node_modules, which the sandbox doesn't have
      gitHooksFor =
        system:
        git-hooks.lib.${system}.run {
          src = ./.;
          hooks = {
            check-yaml.enable = true;
            nixfmt.enable = true;
            # The project's own Prettier (and plugins), not a separately pinned copy
            prettier-project = {
              enable = true;
              name = "prettier";
              entry = "pnpm exec prettier --write --ignore-unknown";
              language = "system";
              types = [ "text" ];
            };
          };
        };
    in
    {
      devShells = forAllSystems (
        system: pkgs:
        let
          gitHooks = gitHooksFor system;
        in
        {
          # No C toolchain: it would put Nix's glibc ldd on the PATH, which can't see the host's libraries, so
          # Playwright's host dependency check fails for the (non-Nix) browsers it downloads
          default = pkgs.mkShellNoCC {
            packages =
              with pkgs;
              [
                nodejs_24
                pnpm_12
                go-task
                gh
                jq
              ]
              ++ gitHooks.enabledPackages;
            # Installs the hooks, writing .pre-commit-config.yaml
            inherit (gitHooks) shellHook;
          };
        }
      );

      formatter = forAllSystems (_: pkgs: pkgs.nixfmt);
    };
}
