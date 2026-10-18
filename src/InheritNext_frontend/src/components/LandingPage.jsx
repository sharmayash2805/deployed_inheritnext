import React, { useState } from "react";
import {
  Box,
  Button,
  Container,
  Heading,
  Text,
  Stack,
  Icon,
  Flex,
  VStack,
  HStack,
  Input,
  InputGroup,
  InputRightElement,
  FormControl,
  FormLabel,
  Card,
  CardBody,
  Divider,
  Badge,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  ModalFooter,
  useToast,
  Tooltip,
  SimpleGrid,
} from "@chakra-ui/react";
import {
  FaFingerprint,
  FaShieldAlt,
  FaInfinity,
  FaGraduationCap,
  FaKey,
  FaLock,
  FaUserCheck,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaBolt,
  FaCheckCircle,
} from "react-icons/fa";
import { RecruiterGuideModal } from "./RecruiterGuideModal";
import {
  USER_CREDENTIALS,
  ADMIN_CREDENTIALS,
  validateCredentials,
  applyScenarioToStorage,
} from "../auth-config";

export const LandingPage = ({ onLogin }) => {
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);

  // User form state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Admin modal form state
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [adminAuthError, setAdminAuthError] = useState("");

  const toast = useToast();

  const handleQuickFillUser = () => {
    setUsername(USER_CREDENTIALS.id);
    setPassword(USER_CREDENTIALS.password);
    setAuthError("");
    toast({
      title: "User Credentials Filled",
      description: "Pre-built ID and Password populated. Click 'Sign In as User'.",
      status: "info",
      duration: 2500,
      isClosable: true,
    });
  };

  const handleUserSubmit = (e) => {
    if (e) e.preventDefault();
    setIsSubmitting(true);
    setAuthError("");

    const result = validateCredentials(username, password);

    if (result.valid) {
      applyScenarioToStorage(result.role);
      toast({
        title: `Welcome, ${result.credentials.displayName}`,
        description: result.role === "admin" 
          ? "Launching Protocol Master Console..." 
          : "Launching personal digital estate sandbox...",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      setTimeout(() => {
        onLogin(result.role);
      }, 500);
    } else {
      setIsSubmitting(false);
      setAuthError(
        "Invalid Credentials: To protect simulation integrity, please use the pre-built User ID and Password, or authorized Admin credentials."
      );
    }
  };

  const handleAdminSubmit = (e) => {
    if (e) e.preventDefault();
    setAdminAuthError("");

    const result = validateCredentials(adminUsername, adminPassword);

    if (result.valid && result.role === "admin") {
      applyScenarioToStorage("admin");
      setIsAdminModalOpen(false);
      toast({
        title: "Admin Master Console Activated",
        description: "Welcome Yash Sharma. Full protocol controls and multi-vault inspection unlocked.",
        status: "success",
        duration: 3500,
        isClosable: true,
      });
      setTimeout(() => {
        onLogin("admin");
      }, 500);
    } else {
      setAdminAuthError(
        "Invalid Admin Credentials: Access restricted to Lead Protocol Administrator."
      );
    }
  };

  return (
    <Box minH="100vh" bg="gray.50">
      {/* Top Navbar */}
      <Flex
        as="header"
        position="sticky"
        top={0}
        zIndex={10}
        align="center"
        justify="space-between"
        wrap="wrap"
        px={8}
        py={4}
        bg="white"
        borderBottom="1px"
        borderColor="gray.200"
        boxShadow="sm"
      >
        <Flex align="center">
          <Box p={2} bg="brand.600" borderRadius="lg" color="white" mr={3}>
            <Icon as={FaShieldAlt} w={5} h={5} />
          </Box>
          <Box>
            <Heading as="h1" size="md" letterSpacing={"tight"} color="gray.800">
              InheritNext
            </Heading>
            <Text fontSize="10px" color="gray.500" fontWeight="bold" textTransform="uppercase">
              Decentralized Legacy Vault & Dead Man's Switch
            </Text>
          </Box>
        </Flex>

        <HStack spacing={3}>
          <Button
            size="sm"
            variant="outline"
            colorScheme="brand"
            leftIcon={<FaGraduationCap />}
            onClick={() => setIsGuideOpen(true)}
            fontSize="xs"
            borderRadius="lg"
          >
            Architecture Guide
          </Button>

          <Button
            size="sm"
            variant="ghost"
            colorScheme="purple"
            leftIcon={<FaKey />}
            onClick={() => setIsAdminModalOpen(true)}
            fontSize="xs"
            borderRadius="lg"
          >
            Admin Portal
          </Button>

          <Button
            size="sm"
            colorScheme="brand"
            onClick={handleQuickFillUser}
            fontSize="xs"
            borderRadius="lg"
          >
            Quick-Fill Demo
          </Button>
        </HStack>
      </Flex>

      {/* Hero & Dual-Card Section */}
      <Container maxW={"6xl"} pt={12} pb={20}>
        <Stack spacing={12} align="center">
          {/* Main Hero Header */}
          <VStack spacing={4} textAlign="center" maxW="3xl">
            <Badge colorScheme="teal" px={3} py={1} borderRadius="full" fontSize="xs">
              Live Protocol Evaluation Sandbox
            </Badge>
            <Heading
              fontWeight={800}
              fontSize={{ base: "3xl", sm: "4xl", md: "5xl" }}
              lineHeight={"115%"}
              color="gray.900"
            >
              Autonomous Inheritance <br />
              <Text as={"span"} color={"brand.600"}>
                Secured on the Internet Computer
              </Text>
            </Heading>
            <Text color={"gray.600"} fontSize={{ base: "md", md: "lg" }} lineHeight="1.7">
              Ensure crypto treasuries, ICRC-2 tokens, and digital keys automatically transfer to designated heirs upon inactivity via on-chain heartbeat timers.
            </Text>
          </VStack>

          {/* Authentication & Scenario Grid */}
          <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={8} w="full" maxW="5xl">
            {/* User Credentials & Quick-Fill Card */}
            <Card
              borderRadius="2xl"
              boxShadow="xl"
              border="1px solid"
              borderColor="brand.200"
              bg="white"
              overflow="hidden"
            >
              <Box bg="brand.900" color="white" px={6} py={4}>
                <Flex justify="space-between" align="center">
                  <HStack spacing={3}>
                    <Icon as={FaUserCheck} color="teal.300" w={5} h={5} />
                    <Box>
                      <Text fontWeight="bold" fontSize="sm">
                        Standard User Sign-In
                      </Text>
                      <Text fontSize="xs" color="gray.300">
                        Pre-built evaluation credentials provided below
                      </Text>
                    </Box>
                  </HStack>
                  <Button
                    size="xs"
                    colorScheme="teal"
                    onClick={handleQuickFillUser}
                    leftIcon={<FaBolt />}
                  >
                    Quick-Fill
                  </Button>
                </Flex>
              </Box>

              <CardBody p={6}>
                <form onSubmit={handleUserSubmit}>
                  <VStack spacing={4} align="stretch">
                    {/* Informational Credentials Banner */}
                    <Box p={3.5} bg="blue.50" borderRadius="xl" border="1px solid" borderColor="blue.100">
                      <HStack justify="space-between" align="start">
                        <Box fontSize="xs">
                          <Text fontWeight="bold" color="blue.900" mb={1}>
                            Pre-Configured User Credentials:
                          </Text>
                          <HStack spacing={2} mb={1}>
                            <Text color="gray.600">User ID:</Text>
                            <Badge colorScheme="blue" fontFamily="mono" textTransform="none">
                              {USER_CREDENTIALS.id}
                            </Badge>
                          </HStack>
                          <HStack spacing={2}>
                            <Text color="gray.600">Password:</Text>
                            <Badge colorScheme="blue" fontFamily="mono" textTransform="none">
                              {USER_CREDENTIALS.password}
                            </Badge>
                          </HStack>
                        </Box>
                        <Button
                          size="xs"
                          variant="outline"
                          colorScheme="blue"
                          onClick={handleQuickFillUser}
                        >
                          Auto-Fill
                        </Button>
                      </HStack>
                    </Box>

                    {/* Auth Error Banner */}
                    {authError && (
                      <Alert status="error" borderRadius="xl" fontSize="xs">
                        <AlertIcon />
                        <Box>
                          <AlertTitle>Login Restricted</AlertTitle>
                          <AlertDescription>{authError}</AlertDescription>
                        </Box>
                      </Alert>
                    )}

                    <FormControl isRequired>
                      <FormLabel fontSize="xs">Username or Email</FormLabel>
                      <Input
                        placeholder="Enter user@inheritnext.io"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          setAuthError("");
                        }}
                        borderRadius="lg"
                        fontSize="sm"
                      />
                    </FormControl>

                    <FormControl isRequired>
                      <FormLabel fontSize="xs">Password</FormLabel>
                      <InputGroup>
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="Enter DemoUser2026!"
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            setAuthError("");
                          }}
                          borderRadius="lg"
                          fontSize="sm"
                        />
                        <InputRightElement>
                          <Button
                            size="xs"
                            variant="ghost"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            <Icon as={showPassword ? FaEyeSlash : FaEye} />
                          </Button>
                        </InputRightElement>
                      </InputGroup>
                    </FormControl>

                    <Button
                      type="submit"
                      colorScheme="brand"
                      size="lg"
                      fontSize="sm"
                      borderRadius="xl"
                      rightIcon={<FaArrowRight />}
                      isLoading={isSubmitting}
                      loadingText="Authenticating..."
                      boxShadow="md"
                      mt={2}
                    >
                      Sign In as User
                    </Button>

                    <HStack justify="space-between" pt={2} fontSize="xs" color="gray.500">
                      <Text>Auto-resets scenario on logout</Text>
                      <Button
                        size="xs"
                        variant="link"
                        colorScheme="purple"
                        onClick={() => setIsAdminModalOpen(true)}
                      >
                        Administrator Access
                      </Button>
                    </HStack>
                  </VStack>
                </form>
              </CardBody>
            </Card>

            {/* Pre-Seeded Scenario Overview Card */}
            <Card borderRadius="2xl" boxShadow="md" border="1px solid" borderColor="gray.200" bg="white">
              <CardBody p={6}>
                <VStack align="stretch" spacing={5}>
                  <Box>
                    <HStack spacing={2} mb={1}>
                      <Icon as={FaShieldAlt} color="brand.600" />
                      <Heading size="sm" color="gray.800">
                        Pre-Seeded Evaluation Scenario
                      </Heading>
                    </HStack>
                    <Text fontSize="xs" color="gray.600">
                      Upon sign-in, the dApp automatically loads a live estate with real-time timers and beneficiaries:
                    </Text>
                  </Box>

                  <VStack align="stretch" spacing={3}>
                    <Box p={3} bg="gray.50" borderRadius="xl" border="1px solid" borderColor="gray.100">
                      <Flex justify="space-between" align="center" mb={1}>
                        <Text fontWeight="bold" fontSize="xs" color="gray.700">
                          Digital Assets In Vault
                        </Text>
                        <Badge colorScheme="purple">3 Assets</Badge>
                      </Flex>
                      <Text fontSize="xs" color="gray.600">
                        • <b>ckBTC Sovereign Reserve</b> (25M Sats / 0.25 ckBTC)
                      </Text>
                      <Text fontSize="xs" color="gray.600">
                        • <b>ICP Treasury Reserve</b> (500 ICP)
                      </Text>
                      <Text fontSize="xs" color="gray.600">
                        • <b>Hardware Enclave Custody Key</b>
                      </Text>
                    </Box>

                    <Box p={3} bg="gray.50" borderRadius="xl" border="1px solid" borderColor="gray.100">
                      <Flex justify="space-between" align="center" mb={1}>
                        <Text fontWeight="bold" fontSize="xs" color="gray.700">
                          Designated Beneficiaries
                        </Text>
                        <Badge colorScheme="blue">100% Allocated</Badge>
                      </Flex>
                      <Text fontSize="xs" color="gray.600">
                        • <b>Sophia Vance</b>: 60% estate allocation
                      </Text>
                      <Text fontSize="xs" color="gray.600">
                        • <b>Marcus Vance</b>: 40% estate allocation
                      </Text>
                    </Box>

                    <Box p={3} bg="gray.50" borderRadius="xl" border="1px solid" borderColor="gray.100">
                      <Flex justify="space-between" align="center" mb={1}>
                        <Text fontWeight="bold" fontSize="xs" color="gray.700">
                          Dead Man's Switch State
                        </Text>
                        <Badge colorScheme="green">Healthy (24d left)</Badge>
                      </Flex>
                      <Text fontSize="xs" color="gray.600">
                        Heartbeat interval 30 days, grace period 7 days. Test time-travel simulations to watch the contract execute!
                      </Text>
                    </Box>
                  </VStack>

                  <HStack justify="space-between" p={3} bg="purple.50" borderRadius="xl" fontSize="xs">
                    <HStack spacing={2} color="purple.800">
                      <Icon as={FaCheckCircle} />
                      <Text fontWeight="medium">Session State Refreshes on Logout</Text>
                    </HStack>
                    <Badge colorScheme="purple">Hermetic</Badge>
                  </HStack>
                </VStack>
              </CardBody>
            </Card>
          </SimpleGrid>

          {/* Three Feature Spotlights */}
          <Box w="full" pt={12}>
            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
              <Card variant="outline" bg="white" borderRadius="xl" p={5}>
                <VStack align="start" spacing={3}>
                  <Box p={3} bg="brand.50" color="brand.600" borderRadius="lg">
                    <Icon as={FaShieldAlt} w={6} h={6} />
                  </Box>
                  <Heading size="xs" color="gray.800">
                    On-Chain Canister Execution
                  </Heading>
                  <Text fontSize="xs" color="gray.600">
                    Smart contract canister holds persistent virtual memory for estate vaults, assets, and heir allotments.
                  </Text>
                </VStack>
              </Card>

              <Card variant="outline" bg="white" borderRadius="xl" p={5}>
                <VStack align="start" spacing={3}>
                  <Box p={3} bg="orange.50" color="orange.600" borderRadius="lg">
                    <Icon as={FaBolt} w={6} h={6} />
                  </Box>
                  <Heading size="xs" color="gray.800">
                    Dead Man's Switch Engine
                  </Heading>
                  <Text fontSize="xs" color="gray.600">
                    ICP periodic heartbeat triggers verify owner proof-of-life and release assets if inactivity exceeds grace period.
                  </Text>
                </VStack>
              </Card>

              <Card variant="outline" bg="white" borderRadius="xl" p={5}>
                <VStack align="start" spacing={3}>
                  <Box p={3} bg="blue.50" color="blue.600" borderRadius="lg">
                    <Icon as={FaInfinity} w={6} h={6} />
                  </Box>
                  <Heading size="xs" color="gray.800">
                    ICRC-2 Standard Tokens
                  </Heading>
                  <Text fontSize="xs" color="gray.600">
                    Non-custodial allowance verification allows smart contracts to disburse tokens without taking private key possession.
                  </Text>
                </VStack>
              </Card>
            </SimpleGrid>
          </Box>
        </Stack>
      </Container>

      {/* Footer */}
      <Box py={8} textAlign="center" borderTop="1px" borderColor="gray.200" bg="white">
        <HStack justify="center" spacing={6} fontSize="xs" color="gray.500">
          <Text>© {new Date().getFullYear()} InheritNext • Distributed Inheritance Protocol</Text>
          <Text>•</Text>
          <Button
            size="xs"
            variant="link"
            colorScheme="gray"
            onClick={() => setIsAdminModalOpen(true)}
          >
            Admin Portal
          </Button>
        </HStack>
      </Box>

      {/* Private Admin Access Modal */}
      <Modal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        size="md"
        isCentered
      >
        <ModalOverlay backdropFilter="blur(4px)" bg="blackAlpha.700" />
        <ModalContent borderRadius="2xl" bg="gray.900" color="white">
          <ModalHeader py={4} borderBottom="1px" borderColor="gray.800">
            <HStack spacing={3}>
              <Box p={2} bg="purple.800" borderRadius="lg" color="purple.200">
                <Icon as={FaKey} />
              </Box>
              <Box>
                <Heading size="sm">Administrator Console Access</Heading>
                <Text fontSize="xs" color="gray.400">
                  InheritNext Protocol Master Console
                </Text>
              </Box>
            </HStack>
          </ModalHeader>
          <ModalCloseButton color="gray.400" />

          <ModalBody py={5}>
            <form onSubmit={handleAdminSubmit}>
              <VStack spacing={4} align="stretch">
                <Text fontSize="xs" color="gray.300">
                  Enter your private credentials to access the <b>Protocol Master Console</b>, global multi-tenant vault inspector, and canister runtime tools.
                </Text>

                {adminAuthError && (
                  <Alert status="error" borderRadius="lg" fontSize="xs" bg="red.900" color="red.200">
                    <AlertIcon color="red.200" />
                    <AlertDescription>{adminAuthError}</AlertDescription>
                  </Alert>
                )}

                <FormControl isRequired>
                  <FormLabel fontSize="xs" color="gray.300">
                    Admin Email or ID
                  </FormLabel>
                  <Input
                    placeholder="yashrgp@gmail.com"
                    value={adminUsername}
                    onChange={(e) => {
                      setAdminUsername(e.target.value);
                      setAdminAuthError("");
                    }}
                    bg="gray.800"
                    borderColor="gray.700"
                    _hover={{ borderColor: "purple.500" }}
                    _focus={{ borderColor: "purple.400" }}
                    fontSize="sm"
                  />
                </FormControl>

                <FormControl isRequired>
                  <FormLabel fontSize="xs" color="gray.300">
                    Admin Password
                  </FormLabel>
                  <InputGroup>
                    <Input
                      type={showAdminPassword ? "text" : "password"}
                      placeholder="Enter admin password"
                      value={adminPassword}
                      onChange={(e) => {
                        setAdminPassword(e.target.value);
                        setAdminAuthError("");
                      }}
                      bg="gray.800"
                      borderColor="gray.700"
                      _hover={{ borderColor: "purple.500" }}
                      _focus={{ borderColor: "purple.400" }}
                      fontSize="sm"
                    />
                    <InputRightElement>
                      <Button
                        size="xs"
                        variant="ghost"
                        colorScheme="gray"
                        onClick={() => setShowAdminPassword(!showAdminPassword)}
                      >
                        <Icon as={showAdminPassword ? FaEyeSlash : FaEye} />
                      </Button>
                    </InputRightElement>
                  </InputGroup>
                </FormControl>

                <Button
                  type="submit"
                  colorScheme="purple"
                  size="md"
                  fontSize="sm"
                  borderRadius="xl"
                  mt={2}
                >
                  Unlock Admin Master Console
                </Button>
              </VStack>
            </form>
          </ModalBody>
        </ModalContent>
      </Modal>

      {/* Recruiter Guide Modal */}
      <RecruiterGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </Box>
  );
};
