import { useState, useEffect } from "react";
import { AuthClient } from "@icp-sdk/auth/client";
import { ChakraProvider, Spinner, Flex, useToast } from "@chakra-ui/react";
import {
  createBackendActor,
  MockBackendActor,
  getCurrentUserRole,
  logoutAndRefreshScenario,
} from "./icp-utils";
import { applyScenarioToStorage } from "./auth-config";
import theme from "./theme";
import { LandingPage } from "./components/LandingPage";
import { Onboarding } from "./components/Onboarding";
import { Dashboard } from "./components/Dashboard";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [actor, setActor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [authClient, setAuthClient] = useState(null);
  const [userRole, setUserRole] = useState(getCurrentUserRole());
  const toast = useToast();

  useEffect(() => {
    initAuth();
  }, []);

  async function initAuth() {
    try {
      const isDemo = localStorage.getItem("inheritnext_auth_demo") === "true";
      const storedRole = getCurrentUserRole();
      setUserRole(storedRole);

      const client = await AuthClient.create();
      setAuthClient(client);

      if (await client.isAuthenticated()) {
        await handleAuthenticated(client);
      } else if (isDemo) {
        await handleAuthenticated(client);
      } else {
        setLoading(false);
      }
    } catch (e) {
      console.error("Auth init error:", e);
      setLoading(false);
    }
  }

  async function handleAuthenticated(client) {
    const identity = client?.getIdentity ? client.getIdentity() : null;
    try {
      localStorage.setItem("inheritnext_auth_demo", "true");
      let newActor = await createBackendActor(identity);
      setActor(newActor);
      setIsAuthenticated(true);

      let registered = false;
      try {
        registered = await newActor.is_registered();
      } catch (callErr) {
        console.warn("Canister call failed, falling back to mock actor:", callErr);
        newActor = new MockBackendActor();
        setActor(newActor);
        registered = await newActor.is_registered();
      }

      setIsRegistered(registered);
      if (registered) {
        try {
          const userProfile = await newActor.get_profile();
          if (userProfile.Ok) {
            setProfile(userProfile.Ok);
          }
        } catch (profErr) {
          console.warn("Could not load user profile:", profErr);
        }
      }
    } catch (e) {
      console.error("Authenticated setup failed", e);
      toast({
        title: "Authentication Error",
        description: "Failed to initialize session. Please try again.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    }
    setLoading(false);
  }

  async function login(role = "user") {
    setUserRole(role);
    localStorage.setItem("inheritnext_current_role", role);

    // Apply pre-seeded defined state
    applyScenarioToStorage(role);

    const client = authClient || (await AuthClient.create());
    if (!authClient) setAuthClient(client);

    const iiCanisterId =
      typeof process !== "undefined" && process.env
        ? process.env.CANISTER_ID_INTERNET_IDENTITY
        : undefined;
    const isMainnet =
      typeof process !== "undefined" && process.env
        ? process.env.DFX_NETWORK === "ic"
        : false;

    // If on mainnet or if local II canister ID is specifically configured:
    if (isMainnet || (iiCanisterId && iiCanisterId !== "undefined")) {
      try {
        await client.login({
          identityProvider: isMainnet
            ? "https://identity.ic0.app"
            : `http://${iiCanisterId}.localhost:4943`,
          onSuccess: () => handleAuthenticated(client),
          onError: (error) => {
            console.warn(
              "Internet Identity login error, falling back to local session:",
              error,
            );
            handleAuthenticated(client);
          },
        });
        return;
      } catch (err) {
        console.warn("Could not initiate popup login, using local session:", err);
      }
    }

    // Default for dev without replica / container environment
    await handleAuthenticated(client);
  }

  async function logout() {
    if (authClient) {
      try {
        await authClient.logout();
      } catch (e) {
        console.warn("Logout error:", e);
      }
    }

    // Cleanly refresh scenario back to pristine defined state
    logoutAndRefreshScenario();

    setIsAuthenticated(false);
    setIsRegistered(false);
    setActor(null);
    setProfile(null);
    setUserRole("user");
    setLoading(false);

    toast({
      title: "Session Refreshed & Signed Out",
      description:
        "Vault scenario has been restored to its canonical state.",
      status: "info",
      duration: 3500,
      isClosable: true,
    });
  }

  async function handleRegister(formData) {
    const { firstName, lastName } = formData;

    if (actor) {
      setLoading(true);
      try {
        const regResult = await actor.register_user(firstName, lastName);
        if (regResult.Err) {
          throw new Error(
            "Registration failed: " + JSON.stringify(regResult.Err),
          );
        }

        setIsRegistered(true);
        const userProfile = await actor.get_profile();
        if (userProfile.Ok) {
          setProfile(userProfile.Ok);
        }

        toast({
          title: "Profile Created",
          description: "Your account has been initialized.",
          status: "success",
          duration: 5000,
          isClosable: true,
        });
      } catch (e) {
        console.error("Registration flow error", e);
        toast({
          title: "Setup Failed",
          description: e.message || "An unexpected error occurred.",
          status: "error",
          duration: 5000,
          isClosable: true,
        });
      }
      setLoading(false);
    }
  }

  const renderContent = () => {
    if (loading) {
      return (
        <Flex minH="100vh" align="center" justify="center" bg="gray.50">
          <Spinner size="xl" color="brand.500" thickness="4px" />
        </Flex>
      );
    }

    if (!isAuthenticated) {
      return <LandingPage onLogin={login} />;
    }

    if (!isRegistered) {
      return <Onboarding onSubmit={handleRegister} isLoading={loading} />;
    }

    return (
      <Dashboard
        profile={profile}
        actor={actor}
        userRole={userRole}
        onLogout={logout}
      />
    );
  };

  return <ChakraProvider theme={theme}>{renderContent()}</ChakraProvider>;
}

export default App;
