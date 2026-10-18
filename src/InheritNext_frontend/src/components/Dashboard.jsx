import React, { useEffect, useState, useRef } from "react";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  CardBody,
  CardHeader,
  Container,
  Divider,
  Flex,
  FormControl,
  FormHelperText,
  FormLabel,
  Heading,
  HStack,
  Icon,
  Input,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Progress,
  Select,
  SimpleGrid,
  Slider,
  SliderFilledTrack,
  SliderThumb,
  SliderTrack,
  Spinner,
  Stat,
  StatHelpText,
  StatLabel,
  StatNumber,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Tag,
  Text,
  Textarea,
  Tooltip,
  useToast,
  VStack,
} from "@chakra-ui/react";
import {
  calculateDmsStatus,
  simulateOverdueVault,
  simulateReleasedVault,
  resetHealthyVault,
} from "../icp-utils";
import {
  FaChevronDown,
  FaClock,
  FaCog,
  FaFileContract,
  FaHeartbeat,
  FaPlus,
  FaQuestionCircle,
  FaSignOutAlt,
  FaWallet,
  FaGraduationCap,
  FaUsers,
  FaUserPlus,
  FaTrash,
  FaEdit,
  FaCheckCircle,
  FaExclamationTriangle,
  FaShieldAlt,
  FaHistory,
  FaCodeBranch,
  FaCoins,
  FaRedo,
  FaBolt,
  FaGift,
  FaCopy,
} from "react-icons/fa";
import { RecruiterGuideModal } from "./RecruiterGuideModal";
import { BranchExplorerModal } from "./BranchExplorerModal";
import { AdminToolbar } from "./AdminToolbar";
import { AdminMasterConsole } from "./AdminMasterConsole";

const StatCard = ({
  label,
  number,
  helpText,
  icon,
  colorScheme = "brand",
  onClick,
  tooltip,
}) => {
  const content = (
    <Card
      height="100%"
      cursor={onClick ? "pointer" : "default"}
      _hover={onClick ? { borderColor: `${colorScheme}.300`, boxShadow: "md" } : {}}
      transition="all 0.2s"
      onClick={onClick}
      borderRadius="xl"
      borderWidth="1px"
    >
      <CardBody p={5}>
        <Flex justifyContent="space-between" alignItems="start">
          <Stat>
            <StatLabel color="gray.500" fontWeight="medium" fontSize="xs" textTransform="uppercase">
              {label}
            </StatLabel>
            <StatNumber
              fontSize="2xl"
              fontWeight="bold"
              color={`${colorScheme}.600`}
              my={1}
            >
              {number}
            </StatNumber>
            <StatHelpText color="gray.400" fontSize="xs" mb={0}>
              {helpText}
            </StatHelpText>
          </Stat>
          <Box
            p={3}
            bg={`${colorScheme}.50`}
            borderRadius="xl"
            color={`${colorScheme}.500`}
          >
            <Icon as={icon} w={5} h={5} />
          </Box>
        </Flex>
      </CardBody>
    </Card>
  );

  if (tooltip) {
    return <Tooltip label={tooltip}>{content}</Tooltip>;
  }
  return content;
};

export const Dashboard = ({ profile, actor, userRole = "user", onLogout }) => {
  const [adminView, setAdminView] = useState("console");
  const [vault, setVault] = useState(null);
  const [assets, setAssets] = useState([]);
  const [heirs, setHeirs] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);
  const [creatingVault, setCreatingVault] = useState(false);
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  // Modals
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isBranchExplorerOpen, setIsBranchExplorerOpen] = useState(false);
  const [isAddAssetOpen, setIsAddAssetOpen] = useState(false);
  const [isAddHeirOpen, setIsAddHeirOpen] = useState(false);
  const [isEditHeirOpen, setIsEditHeirOpen] = useState(false);
  const [isDmsSettingsOpen, setIsDmsSettingsOpen] = useState(false);
  const [selectedHeirToEdit, setSelectedHeirToEdit] = useState(null);
  const [selectedAssetDetail, setSelectedAssetDetail] = useState(null);

  // Form States
  const [assetForm, setAssetForm] = useState({
    name: "",
    description: "",
    tokenType: "ICRC2Token",
    amount: "1000",
    ledgerCanister: "ryjl3-hexac-ancestor-cai", // ICP Ledger Canister ID
    heirPrincipal: "",
    heirPercentage: "100",
  });

  const [heirForm, setHeirForm] = useState({
    name: "",
    principalId: "",
    allocationPercentage: 50,
  });

  const [editHeirForm, setEditHeirForm] = useState({
    name: "",
    principalId: "",
    allocationPercentage: 50,
  });

  const [dmsSettingsForm, setDmsSettingsForm] = useState({
    heartbeatIntervalDays: 30,
    gracePeriodDays: 7,
  });

  const toast = useToast();

  const fullName = profile
    ? `${profile.first_name} ${profile.last_name}`
    : "Vault Owner";

  useEffect(() => {
    if (actor) {
      loadAllData();
    }
  }, [actor]);

  const loadAllData = async () => {
    setLoading(true);
    await Promise.all([loadVault(), loadAssets(), loadHeirs(), loadAuditLogs()]);
    setLoading(false);
  };

  const loadVault = async () => {
    try {
      const res = await actor.get_my_vault();
      if (res.Ok) {
        setVault(res.Ok);
        // Pre-fill DMS settings if available
        if (res.Ok.dms) {
          const intervalDays = Number(
            BigInt(res.Ok.dms.heartbeat_interval) / 86_400_000_000_000n
          );
          const graceDays = Number(
            BigInt(res.Ok.dms.grace_period) / 86_400_000_000_000n
          );
          setDmsSettingsForm({
            heartbeatIntervalDays: intervalDays || 30,
            gracePeriodDays: graceDays || 7,
          });
        }
      } else {
        setVault(null);
      }
    } catch (e) {
      console.error("Error loading vault:", e);
    }
  };

  const loadAssets = async () => {
    try {
      if (actor.list_my_assets) {
        const res = await actor.list_my_assets();
        setAssets(res || []);
      }
    } catch (e) {
      console.error("Error loading assets:", e);
    }
  };

  const loadHeirs = async () => {
    try {
      if (actor.get_my_heirs) {
        const res = await actor.get_my_heirs();
        setHeirs(res || []);
      }
    } catch (e) {
      console.error("Error loading heirs:", e);
    }
  };

  const loadAuditLogs = async () => {
    try {
      if (actor.get_audit_logs) {
        const logs = await actor.get_audit_logs();
        setAuditLogs(logs || []);
      }
    } catch (e) {
      console.error("Error loading audit logs:", e);
    }
  };

  const handleCreateVault = async () => {
    try {
      setCreatingVault(true);
      const res = await actor.create_vault();
      if (res.Err) {
        throw new Error(res.Err);
      }
      toast({
        title: "Vault Initialized Successfully",
        description:
          "Your digital inheritance vault is active. You can now add assets and designate beneficiaries.",
        status: "success",
        duration: 4000,
        isClosable: true,
      });
      await loadAllData();
    } catch (e) {
      toast({
        title: "Vault Activation Failed",
        description: e.message || "Could not create vault.",
        status: "error",
        isClosable: true,
      });
    } finally {
      setCreatingVault(false);
    }
  };

  const handleCheckIn = async () => {
    try {
      setCheckingIn(true);
      const res = await actor.heartbeat();
      if (res.Err) {
        throw new Error(res.Err);
      }

      toast({
        title: "Heartbeat Check-In Received",
        description: "Your proof of life has been recorded. Countdown timer reset.",
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      await loadAllData();
    } catch (e) {
      toast({
        title: "Check-in Failed",
        description: e.message || "Could not send heartbeat.",
        status: "error",
        isClosable: true,
      });
    } finally {
      setCheckingIn(false);
    }
  };

  // Add Asset Handler
  const handleAddAssetSubmit = async () => {
    if (!assetForm.name.trim()) {
      toast({
        title: "Asset Name Required",
        description: "Please enter an identifying name for this asset.",
        status: "warning",
      });
      return;
    }

    try {
      const assetType = {
        ICRC2Token: {
          ledger_canister: {
            toText: () => assetForm.ledgerCanister.trim(),
            toString: () => assetForm.ledgerCanister.trim(),
          },
          amount: BigInt(assetForm.amount || 0),
        },
      };

      const heirAssignments = [];
      if (assetForm.heirPrincipal) {
        heirAssignments.push({
          heir_principal: {
            toText: () => assetForm.heirPrincipal,
            toString: () => assetForm.heirPrincipal,
          },
          percentage: Number(assetForm.heirPercentage || 100),
        });
      }

      const res = await actor.add_asset(
        assetForm.name.trim(),
        assetForm.description.trim(),
        assetType,
        heirAssignments
      );

      if (res.Err) {
        throw new Error(res.Err);
      }

      toast({
        title: "Asset Deposited to Vault",
        description: `Successfully registered "${assetForm.name}".`,
        status: "success",
        duration: 4000,
      });

      setIsAddAssetOpen(false);
      setAssetForm({
        name: "",
        description: "",
        tokenType: "ICRC2Token",
        amount: "1000",
        ledgerCanister: "ryjl3-hexac-ancestor-cai",
        heirPrincipal: "",
        heirPercentage: "100",
      });
      await loadAllData();
    } catch (e) {
      toast({
        title: "Failed to Add Asset",
        description: e.message || "An unexpected error occurred.",
        status: "error",
      });
    }
  };

  // Delete Asset Handler
  const handleDeleteAsset = async (assetId) => {
    try {
      const res = await actor.remove_asset_by_id(BigInt(assetId));
      if (res.Err) {
        throw new Error(res.Err);
      }
      toast({
        title: "Asset Removed",
        description: "The asset was removed from your vault registry.",
        status: "info",
        duration: 3000,
      });
      await loadAllData();
    } catch (e) {
      toast({
        title: "Could not remove asset",
        description: e.message || "Failed to remove asset.",
        status: "error",
      });
    }
  };

  // Add Heir Handler
  const handleAddHeirSubmit = async () => {
    if (!heirForm.name.trim()) {
      toast({
        title: "Beneficiary Name Required",
        description: "Please enter the beneficiary's name.",
        status: "warning",
      });
      return;
    }
    if (!heirForm.principalId.trim()) {
      toast({
        title: "Principal ID Required",
        description: "Please enter a valid Internet Computer Principal ID.",
        status: "warning",
      });
      return;
    }

    try {
      const res = await actor.add_heir(
        heirForm.principalId.trim(),
        heirForm.name.trim(),
        Number(heirForm.allocationPercentage)
      );

      if (res.Err) {
        throw new Error(res.Err);
      }

      toast({
        title: "Beneficiary Assigned",
        description: `${heirForm.name} allocated ${heirForm.allocationPercentage}% of vault assets.`,
        status: "success",
        duration: 4000,
      });

      setIsAddHeirOpen(false);
      setHeirForm({
        name: "",
        principalId: "",
        allocationPercentage: 50,
      });
      await loadAllData();
    } catch (e) {
      toast({
        title: "Failed to Assign Beneficiary",
        description: e.message || "Could not add beneficiary.",
        status: "error",
      });
    }
  };

  // Edit Heir Handler
  const handleEditHeirSubmit = async () => {
    try {
      const res = await actor.update_heir(
        editHeirForm.principalId,
        editHeirForm.name.trim() || undefined,
        Number(editHeirForm.allocationPercentage) || undefined
      );

      if (res.Err) {
        throw new Error(res.Err);
      }

      toast({
        title: "Beneficiary Allocation Updated",
        status: "success",
        duration: 3000,
      });

      setIsEditHeirOpen(false);
      await loadAllData();
    } catch (e) {
      toast({
        title: "Update Failed",
        description: e.message || "Could not update beneficiary.",
        status: "error",
      });
    }
  };

  // Remove Heir Handler
  const handleRemoveHeir = async (heirPrin) => {
    try {
      const res = await actor.remove_heir(heirPrin);
      if (res.Err) {
        throw new Error(res.Err);
      }
      toast({
        title: "Beneficiary Removed",
        description: "The beneficiary has been removed from your vault.",
        status: "info",
        duration: 3000,
      });
      await loadAllData();
    } catch (e) {
      toast({
        title: "Remove Failed",
        description: e.message || "Could not remove beneficiary.",
        status: "error",
      });
    }
  };

  // DMS Schedule Settings Save
  const handleSaveDmsSettings = async () => {
    try {
      const res = await actor.configure_dms(
        Number(dmsSettingsForm.heartbeatIntervalDays),
        Number(dmsSettingsForm.gracePeriodDays)
      );
      if (res.Err) {
        throw new Error(res.Err);
      }
      toast({
        title: "Schedule Updated",
        description: `Heartbeat interval set to ${dmsSettingsForm.heartbeatIntervalDays} days with a ${dmsSettingsForm.gracePeriodDays}-day grace period.`,
        status: "success",
        duration: 4000,
      });
      setIsDmsSettingsOpen(false);
      await loadAllData();
    } catch (e) {
      toast({
        title: "Failed to configure switch",
        description: e.message || "Could not update schedule.",
        status: "error",
      });
    }
  };

  // Helper: Generate a simulated ICP Principal for quick testing
  const generateSimulatedPrincipal = () => {
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    const segment = () =>
      Array.from({ length: 5 }, () =>
        chars.charAt(Math.floor(Math.random() * chars.length))
      ).join("");
    return `${segment()}-${segment()}-${segment()}-${segment()}-cai`;
  };

  // DMS Info
  const dmsInfo = calculateDmsStatus(vault);
  const vaultStatus = vault?.status
    ? typeof vault.status === "object"
      ? Object.keys(vault.status)[0]
      : String(vault.status)
    : "NotCreated";

  // Total allocated percentage
  const totalAllocationPct = heirs.reduce(
    (sum, h) => sum + Number(h.allocation_percentage || 0),
    0
  );
  const remainingAllocationPct = Math.max(0, 100 - totalAllocationPct);

  // If Admin is in Master Console mode, render the authoritative Protocol Master Console
  if (userRole === "admin" && adminView === "console") {
    return (
      <AdminMasterConsole
        onSwitchToPersonalVault={() => setAdminView("vault")}
        onStateChanged={loadAllData}
      />
    );
  }

  return (
    <Box minH="100vh" bg="gray.50">
      {userRole === "admin" && <AdminToolbar onStateChanged={loadAllData} />}
      {userRole === "admin" && (
        <Box bg="purple.950" color="purple.200" px={6} py={2.5} borderBottom="1px solid" borderColor="purple.800" fontSize="xs">
          <Flex maxW="7xl" mx="auto" justify="space-between" align="center" wrap="wrap" gap={2}>
            <HStack spacing={2}>
              <Icon as={FaShieldAlt} color="purple.400" />
              <Text fontWeight="bold">Viewing Personal Sovereign Vault • Root Admin: Yash Sharma (yashrgp@gmail.com)</Text>
            </HStack>
            <Button size="xs" colorScheme="purple" variant="solid" onClick={() => setAdminView("console")}>
              ← Return to Protocol Master Console
            </Button>
          </Flex>
        </Box>
      )}
      {/* Top Navigation Bar */}
      <Box
        bg="white"
        px={6}
        borderBottom="1px"
        borderColor="gray.200"
        position="sticky"
        top={0}
        zIndex={10}
        boxShadow="sm"
      >
        <Flex
          h={20}
          alignItems="center"
          justifyContent="space-between"
          maxW="7xl"
          mx="auto"
        >
          {/* Logo & Brand */}
          <Flex alignItems="center" gap={3}>
            <Box
              w={10}
              h={10}
              bg="brand.600"
              borderRadius="xl"
              display="flex"
              alignItems="center"
              justifyContent="center"
              boxShadow="md"
            >
              <Icon as={FaShieldAlt} color="white" w={5} h={5} />
            </Box>
            <Box>
              <Heading size="md" color="gray.800" letterSpacing="tight">
                InheritNext
              </Heading>
              <Text fontSize="10px" color="gray.500" fontWeight="bold" textTransform="uppercase">
                Decentralized Inheritance Protocol
              </Text>
            </Box>
          </Flex>

          {/* Action Center */}
          <Flex alignItems="center" gap={3}>
            <Button
              size="sm"
              variant="outline"
              colorScheme="purple"
              leftIcon={<FaCodeBranch />}
              onClick={() => setIsBranchExplorerOpen(true)}
              fontSize="xs"
              borderRadius="lg"
            >
              Branches (6/6)
            </Button>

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

            {vault && (
              <Tooltip label="Configure Dead Man's Switch Schedule">
                <Button
                  variant="ghost"
                  size="sm"
                  borderRadius="lg"
                  onClick={() => setIsDmsSettingsOpen(true)}
                >
                  <Icon as={FaCog} color="gray.600" />
                </Button>
              </Tooltip>
            )}

            {/* Profile Dropdown */}
            <Menu>
              <MenuButton
                as={Button}
                rounded="full"
                variant="ghost"
                cursor="pointer"
                minW={0}
                p={1}
              >
                <Flex align="center" gap={2}>
                  <Avatar
                    size="sm"
                    name={fullName}
                    bg="brand.500"
                    color="white"
                  />
                  <Box display={{ base: "none", md: "block" }} textAlign="left">
                    <HStack spacing={1}>
                      <Text fontSize="xs" fontWeight="bold" color="gray.700">
                        {fullName}
                      </Text>
                      <Badge
                        colorScheme={userRole === "admin" ? "purple" : "teal"}
                        fontSize="9px"
                        borderRadius="full"
                        px={1.5}
                      >
                        {userRole === "admin" ? "Admin" : "User"}
                      </Badge>
                    </HStack>
                    <Text fontSize="10px" color="gray.400">
                      {vault ? `Vault: ${vaultStatus}` : "No Active Vault"}
                    </Text>
                  </Box>
                  <Icon
                    as={FaChevronDown}
                    color="gray.400"
                    fontSize="xs"
                    display={{ base: "none", md: "block" }}
                  />
                </Flex>
              </MenuButton>
              <MenuList boxShadow="xl" border="none" p={2} borderRadius="xl">
                <MenuItem
                  borderRadius="md"
                  icon={<FaCodeBranch />}
                  onClick={() => setIsBranchExplorerOpen(true)}
                >
                  Git Branches Breakdown
                </MenuItem>
                <MenuItem
                  borderRadius="md"
                  icon={<FaCog />}
                  isDisabled={!vault}
                  onClick={() => setIsDmsSettingsOpen(true)}
                >
                  Switch Schedule Settings
                </MenuItem>
                <MenuItem
                  borderRadius="md"
                  icon={<FaGraduationCap />}
                  onClick={() => setIsGuideOpen(true)}
                >
                  Protocol & System Guide
                </MenuItem>
                <Divider my={2} />
                <MenuItem
                  icon={<FaSignOutAlt />}
                  onClick={onLogout}
                  color="red.500"
                  borderRadius="md"
                >
                  Sign Out
                </MenuItem>
              </MenuList>
            </Menu>
          </Flex>
        </Flex>
      </Box>

      {/* Main Container */}
      <Container maxW="7xl" py={8}>
        {loading ? (
          <Flex justify="center" align="center" minH="400px" direction="column" gap={4}>
            <Spinner size="xl" color="brand.500" thickness="4px" />
            <Text color="gray.500" fontSize="sm">
              Connecting to Internet Computer smart canister...
            </Text>
          </Flex>
        ) : (
          <>
            {/* Vault Activation Alert (When not yet created) */}
            {!vault ? (
              <Box mb={8}>
                <Card
                  variant="outline"
                  bg="gradient-to-r"
                  borderColor="brand.200"
                  boxShadow="sm"
                  borderRadius="2xl"
                  overflow="hidden"
                >
                  <CardBody p={{ base: 6, md: 8 }}>
                    <Flex
                      direction={{ base: "column", md: "row" }}
                      align="center"
                      justify="space-between"
                      gap={6}
                    >
                      <Flex gap={5} align="start">
                        <Box
                          p={4}
                          bg="brand.50"
                          borderRadius="2xl"
                          boxShadow="inner"
                          color="brand.600"
                        >
                          <Icon as={FaShieldAlt} w={8} h={8} />
                        </Box>
                        <Box>
                          <HStack spacing={2} mb={1}>
                            <Heading size="md" color="gray.800">
                              Initialize Your Digital Legacy Vault
                            </Heading>
                            <Badge colorScheme="blue" borderRadius="full">
                              Smart Contract Ready
                            </Badge>
                          </HStack>
                          <Text color="gray.600" maxW="2xl" fontSize="sm">
                            Create your smart canister vault to store ICRC-2 tokens, crypto keys, and digital assets.
                            Set up automated Dead Man's Switch checks so assets seamlessly transfer to your heirs if inactivity is detected.
                          </Text>
                        </Box>
                      </Flex>
                      <Button
                        colorScheme="brand"
                        size="lg"
                        leftIcon={<FaPlus />}
                        onClick={handleCreateVault}
                        isLoading={creatingVault}
                        loadingText="Deploying Vault..."
                        boxShadow="md"
                        flexShrink={0}
                        borderRadius="xl"
                      >
                        Create My Vault
                      </Button>
                    </Flex>
                  </CardBody>
                </Card>
              </Box>
            ) : (
              /* Active Vault Status Banner */
              <Box mb={8}>
                <Card
                  bg={
                    vaultStatus === "Released"
                      ? "purple.50"
                      : dmsInfo?.isOverdue
                      ? "red.50"
                      : "green.50"
                  }
                  borderColor={
                    vaultStatus === "Released"
                      ? "purple.200"
                      : dmsInfo?.isOverdue
                      ? "red.200"
                      : "green.200"
                  }
                  borderWidth="1px"
                  borderRadius="2xl"
                  boxShadow="sm"
                >
                  <CardBody p={{ base: 6, md: 8 }}>
                    <Flex
                      direction={{ base: "column", md: "row" }}
                      align="center"
                      justify="space-between"
                      gap={6}
                    >
                      <Flex gap={5} align="start">
                        <Box
                          p={4}
                          bg="white"
                          borderRadius="2xl"
                          boxShadow="sm"
                          color={
                            vaultStatus === "Released"
                              ? "purple.600"
                              : dmsInfo?.isOverdue
                              ? "red.500"
                              : "green.500"
                          }
                        >
                          <Icon
                            as={
                              vaultStatus === "Released"
                                ? FaGift
                                : dmsInfo?.isOverdue
                                ? FaExclamationTriangle
                                : FaHeartbeat
                            }
                            w={8}
                            h={8}
                          />
                        </Box>
                        <Box>
                          <HStack mb={1.5} spacing={3}>
                            <Heading
                              size="md"
                              color={
                                vaultStatus === "Released"
                                  ? "purple.900"
                                  : dmsInfo?.isOverdue
                                  ? "red.900"
                                  : "green.900"
                              }
                            >
                              {vaultStatus === "Released"
                                ? "Vault Released: Assets Transferred to Heirs"
                                : dmsInfo?.isOverdue
                                ? "Heartbeat Overdue — Grace Period Active"
                                : "Vault Active & Secure"}
                            </Heading>
                            <Badge
                              colorScheme={
                                vaultStatus === "Released"
                                  ? "purple"
                                  : dmsInfo?.isOverdue
                                  ? "red"
                                  : "green"
                              }
                              fontSize="xs"
                              px={2.5}
                              py={0.5}
                              borderRadius="full"
                            >
                              Status: {vaultStatus}
                            </Badge>
                          </HStack>

                          <Text
                            color={
                              vaultStatus === "Released"
                                ? "purple.700"
                                : dmsInfo?.isOverdue
                                ? "red.700"
                                : "green.700"
                            }
                            maxW="2xl"
                            fontSize="sm"
                          >
                            {vaultStatus === "Released"
                              ? "The dead man's switch triggered after inactivity. Designated beneficiaries can now view and claim their allocated portions."
                              : dmsInfo?.isOverdue
                              ? "You missed your scheduled check-in. The vault is in the grace period. Check in now to prevent automatic asset distribution!"
                              : `Check-in is up to date! Next proof-of-life ping is due by ${dmsInfo?.nextDueDate} (${dmsInfo?.daysRemaining} days remaining).`}
                          </Text>
                        </Box>
                      </Flex>

                      <HStack spacing={3}>
                        {vaultStatus === "Released" ? (
                          <Button
                            colorScheme="purple"
                            size="md"
                            leftIcon={<FaRedo />}
                            onClick={async () => {
                              resetHealthyVault();
                              await loadAllData();
                              toast({
                                title: "Vault Reactivated",
                                description: "Restored vault to Active state for testing.",
                                status: "success",
                              });
                            }}
                            borderRadius="xl"
                          >
                            Reactivate Vault
                          </Button>
                        ) : (
                          <Button
                            colorScheme={dmsInfo?.isOverdue ? "red" : "green"}
                            size="lg"
                            leftIcon={<FaHeartbeat />}
                            onClick={handleCheckIn}
                            isLoading={checkingIn}
                            loadingText="Recording ping..."
                            boxShadow="md"
                            borderRadius="xl"
                          >
                            Check In Now
                          </Button>
                        )}

                        <Button
                          variant="outline"
                          size="lg"
                          leftIcon={<FaCog />}
                          onClick={() => setIsDmsSettingsOpen(true)}
                          borderRadius="xl"
                        >
                          Schedule
                        </Button>
                      </HStack>
                    </Flex>
                  </CardBody>
                </Card>
              </Box>
            )}

            {/* Quick Stat Summary Cards */}
            <SimpleGrid columns={{ base: 1, sm: 2, md: 4 }} spacing={5} mb={8}>
              <StatCard
                label="Next Check-in"
                number={dmsInfo ? `${dmsInfo.daysRemaining}d` : "-"}
                helpText={dmsInfo ? `Due: ${dmsInfo.nextDueDate}` : "Vault inactive"}
                icon={FaClock}
                colorScheme={
                  vaultStatus === "Released"
                    ? "purple"
                    : dmsInfo?.daysRemaining < 3
                    ? "red"
                    : dmsInfo?.daysRemaining < 7
                    ? "orange"
                    : "brand"
                }
                tooltip="Countdown until next proof of life check-in"
              />

              <StatCard
                label="Total Assets Stored"
                number={assets.length}
                helpText={
                  assets.length === 1
                    ? "1 digital asset registered"
                    : `${assets.length} digital assets registered`
                }
                icon={FaWallet}
                colorScheme="teal"
                onClick={() => setActiveTabIndex(0)}
                tooltip="From Assets-Addition branch"
              />

              <StatCard
                label="Beneficiaries Designated"
                number={heirs.length}
                helpText={`${totalAllocationPct}% of estate allocated`}
                icon={FaUsers}
                colorScheme="blue"
                onClick={() => setActiveTabIndex(1)}
                tooltip="From Heir-Addition branch"
              />

              <StatCard
                label="Dead Man's Switch"
                number={
                  vault?.dms
                    ? `${Number(BigInt(vault.dms.heartbeat_interval) / 86_400_000_000_000n)}d`
                    : "30d"
                }
                helpText={
                  vault?.dms
                    ? `Grace: ${Number(BigInt(vault.dms.grace_period) / 86_400_000_000_000n)}d`
                    : "Grace: 7d"
                }
                icon={FaBolt}
                colorScheme="orange"
                onClick={() => setActiveTabIndex(2)}
                tooltip="From Heartbeat-feature-implemented branch"
              />
            </SimpleGrid>

            {/* Main Feature Tabs */}
            {vault && (
              <Card borderRadius="2xl" overflow="hidden" boxShadow="sm" borderWidth="1px">
                <Tabs
                  variant="line"
                  colorScheme="brand"
                  index={activeTabIndex}
                  onChange={(idx) => setActiveTabIndex(idx)}
                >
                  <TabList px={6} pt={4} borderBottomWidth="1px" borderColor="gray.100" bg="white">
                    <Tab fontWeight="bold" fontSize="sm" py={4}>
                      <HStack spacing={2}>
                        <Icon as={FaWallet} />
                        <Text>My Assets</Text>
                        <Badge colorScheme="teal" borderRadius="full">
                          {assets.length}
                        </Badge>
                      </HStack>
                    </Tab>

                    <Tab fontWeight="bold" fontSize="sm" py={4}>
                      <HStack spacing={2}>
                        <Icon as={FaUsers} />
                        <Text>Heirs & Beneficiaries</Text>
                        <Badge colorScheme="blue" borderRadius="full">
                          {heirs.length}
                        </Badge>
                      </HStack>
                    </Tab>

                    <Tab fontWeight="bold" fontSize="sm" py={4}>
                      <HStack spacing={2}>
                        <Icon as={FaBolt} />
                        <Text>Dead Man's Switch Automation</Text>
                        {dmsInfo?.isOverdue && (
                          <Badge colorScheme="red" borderRadius="full">
                            Alert
                          </Badge>
                        )}
                      </HStack>
                    </Tab>

                    <Tab fontWeight="bold" fontSize="sm" py={4}>
                      <HStack spacing={2}>
                        <Icon as={FaGift} />
                        <Text>Beneficiary Claim Portal</Text>
                        {vaultStatus === "Released" && (
                          <Badge colorScheme="purple" borderRadius="full">
                            Claimable
                          </Badge>
                        )}
                      </HStack>
                    </Tab>

                    <Tab fontWeight="bold" fontSize="sm" py={4}>
                      <HStack spacing={2}>
                        <Icon as={FaHistory} />
                        <Text>Audit Trail</Text>
                      </HStack>
                    </Tab>
                  </TabList>

                  <TabPanels bg="gray.50">
                    {/* TAB 1: ASSETS (Assets-Addition Branch) */}
                    <TabPanel p={{ base: 4, md: 6 }}>
                      <VStack align="stretch" spacing={6}>
                        <Flex justify="space-between" align="center" wrap="wrap" gap={4}>
                          <Box>
                            <HStack spacing={2}>
                              <Heading size="md" color="gray.800">
                                Digital Assets Vault
                              </Heading>
                              <Badge colorScheme="purple">Assets-Addition Branch</Badge>
                            </HStack>
                            <Text color="gray.500" fontSize="sm" mt={0.5}>
                              Securely register and manage ICRC-2 tokens, smart contracts, and digital keys.
                            </Text>
                          </Box>

                          <Button
                            colorScheme="brand"
                            leftIcon={<FaPlus />}
                            onClick={() => setIsAddAssetOpen(true)}
                            borderRadius="xl"
                            size="md"
                          >
                            Add Asset to Vault
                          </Button>
                        </Flex>

                        {assets.length === 0 ? (
                          <Card variant="outline" bg="white" borderRadius="xl" p={10} textAlign="center">
                            <VStack spacing={4} maxW="md" mx="auto">
                              <Box p={4} bg="teal.50" color="teal.500" borderRadius="full">
                                <Icon as={FaWallet} w={8} h={8} />
                              </Box>
                              <Heading size="sm" color="gray.700">
                                No Assets Added Yet
                              </Heading>
                              <Text fontSize="sm" color="gray.500">
                                Start by depositing an ICRC-2 token, crypto treasury, or digital key to your inheritance vault.
                              </Text>
                              <Button
                                colorScheme="brand"
                                size="sm"
                                leftIcon={<FaPlus />}
                                onClick={() => setIsAddAssetOpen(true)}
                                borderRadius="lg"
                              >
                                Deposit First Asset
                              </Button>
                            </VStack>
                          </Card>
                        ) : (
                          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={5}>
                            {assets.map((asset) => (
                              <Card
                                key={asset.id}
                                variant="outline"
                                bg="white"
                                borderRadius="xl"
                                boxShadow="sm"
                                _hover={{ borderColor: "brand.300", boxShadow: "md" }}
                                transition="all 0.2s"
                              >
                                <CardBody p={5}>
                                  <VStack align="stretch" spacing={3}>
                                    <Flex justify="space-between" align="start">
                                      <HStack spacing={3}>
                                        <Box p={2.5} bg="purple.50" color="purple.600" borderRadius="lg">
                                          <Icon as={FaCoins} w={5} h={5} />
                                        </Box>
                                        <Box>
                                          <Heading size="sm" color="gray.800" noOfLines={1}>
                                            {asset.name}
                                          </Heading>
                                          <Text fontSize="11px" color="gray.400">
                                            ID #{asset.id} • {new Date(asset.created_at || Date.now()).toLocaleDateString()}
                                          </Text>
                                        </Box>
                                      </HStack>
                                      <Button
                                        size="xs"
                                        variant="ghost"
                                        colorScheme="red"
                                        onClick={() => handleDeleteAsset(asset.id)}
                                      >
                                        <Icon as={FaTrash} />
                                      </Button>
                                    </Flex>

                                    <Text fontSize="xs" color="gray.600" noOfLines={2}>
                                      {asset.description || "No description provided."}
                                    </Text>

                                    <Divider />

                                    <Box fontSize="xs">
                                      <HStack justify="space-between" mb={1}>
                                        <Text color="gray.500">Asset Type:</Text>
                                        <Badge colorScheme="purple" fontSize="10px">
                                          {typeof asset.asset_type === "object"
                                            ? Object.keys(asset.asset_type)[0]
                                            : "ICRC-2 Token"}
                                        </Badge>
                                      </HStack>
                                      {asset.asset_type?.ICRC2Token && (
                                        <HStack justify="space-between">
                                          <Text color="gray.500">Amount:</Text>
                                          <Text fontWeight="bold" color="gray.800">
                                            {asset.asset_type.ICRC2Token.amount?.toString()} Units
                                          </Text>
                                        </HStack>
                                      )}
                                    </Box>

                                    {/* Heir Assignment Status */}
                                    <Box p={2.5} bg="gray.50" borderRadius="lg" fontSize="11px">
                                      <HStack justify="space-between">
                                        <Text color="gray.500">Heir Assignment:</Text>
                                        <Text fontWeight="medium" color="brand.600">
                                          {asset.heir_assignment && asset.heir_assignment.length > 0
                                            ? `${asset.heir_assignment.length} Assigned`
                                            : "Vault Default Rules"}
                                        </Text>
                                      </HStack>
                                    </Box>
                                  </VStack>
                                </CardBody>
                              </Card>
                            ))}
                          </SimpleGrid>
                        )}
                      </VStack>
                    </TabPanel>

                    {/* TAB 2: HEIRS & BENEFICIARIES (Heir-Addition Branch) */}
                    <TabPanel p={{ base: 4, md: 6 }}>
                      <VStack align="stretch" spacing={6}>
                        <Flex justify="space-between" align="center" wrap="wrap" gap={4}>
                          <Box>
                            <HStack spacing={2}>
                              <Heading size="md" color="gray.800">
                                Designated Beneficiaries & Heirs
                              </Heading>
                              <Badge colorScheme="teal">Heir-Addition Branch</Badge>
                            </HStack>
                            <Text color="gray.500" fontSize="sm" mt={0.5}>
                              Assign legal and programmatic heirs entitled to receive stored assets upon switch release.
                            </Text>
                          </Box>

                          <Button
                            colorScheme="blue"
                            leftIcon={<FaUserPlus />}
                            onClick={() => setIsAddHeirOpen(true)}
                            borderRadius="xl"
                            size="md"
                            isDisabled={remainingAllocationPct <= 0}
                          >
                            Assign New Beneficiary
                          </Button>
                        </Flex>

                        {/* Allocation Meter */}
                        <Card variant="outline" bg="white" borderRadius="xl" p={5}>
                          <VStack align="stretch" spacing={3}>
                            <Flex justify="space-between" align="center">
                              <Text fontSize="sm" fontWeight="bold" color="gray.700">
                                Total Estate Allocation: {totalAllocationPct}%
                              </Text>
                              <Badge
                                colorScheme={
                                  totalAllocationPct === 100
                                    ? "green"
                                    : totalAllocationPct > 0
                                    ? "blue"
                                    : "gray"
                                }
                                fontSize="xs"
                                px={2.5}
                                py={0.5}
                                borderRadius="full"
                              >
                                {100 - totalAllocationPct}% Remaining Capacity
                              </Badge>
                            </Flex>

                            <Progress
                              value={totalAllocationPct}
                              size="sm"
                              colorScheme={totalAllocationPct === 100 ? "green" : "blue"}
                              borderRadius="full"
                            />

                            <Text fontSize="xs" color="gray.400">
                              Smart contract enforces that the sum of all beneficiary percentages cannot exceed 100%.
                            </Text>
                          </VStack>
                        </Card>

                        {/* Heir List */}
                        {heirs.length === 0 ? (
                          <Card variant="outline" bg="white" borderRadius="xl" p={10} textAlign="center">
                            <VStack spacing={4} maxW="md" mx="auto">
                              <Box p={4} bg="blue.50" color="blue.500" borderRadius="full">
                                <Icon as={FaUsers} w={8} h={8} />
                              </Box>
                              <Heading size="sm" color="gray.700">
                                No Beneficiaries Assigned Yet
                              </Heading>
                              <Text fontSize="sm" color="gray.500">
                                Designate heirs with their ICP Principal ID and allocation percentage to ensure your digital assets are safely transferred.
                              </Text>
                              <Button
                                colorScheme="blue"
                                size="sm"
                                leftIcon={<FaUserPlus />}
                                onClick={() => setIsAddHeirOpen(true)}
                                borderRadius="lg"
                              >
                                Assign Beneficiary
                              </Button>
                            </VStack>
                          </Card>
                        ) : (
                          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={5}>
                            {heirs.map((heir, idx) => {
                              const prinText = heir.heir_prin?.toText
                                ? heir.heir_prin.toText()
                                : String(heir.heir_prin);

                              return (
                                <Card
                                  key={idx}
                                  variant="outline"
                                  bg="white"
                                  borderRadius="xl"
                                  boxShadow="sm"
                                  _hover={{ borderColor: "blue.300", boxShadow: "md" }}
                                  transition="all 0.2s"
                                >
                                  <CardBody p={5}>
                                    <VStack align="stretch" spacing={3}>
                                      <Flex justify="space-between" align="start">
                                        <HStack spacing={3}>
                                          <Avatar size="sm" name={heir.name} bg="blue.500" color="white" />
                                          <Box>
                                            <Heading size="sm" color="gray.800" noOfLines={1}>
                                              {heir.name}
                                            </Heading>
                                            <Badge colorScheme="blue" fontSize="10px">
                                              Allocated: {heir.allocation_percentage}%
                                            </Badge>
                                          </Box>
                                        </HStack>

                                        <HStack spacing={1}>
                                          <Button
                                            size="xs"
                                            variant="ghost"
                                            colorScheme="blue"
                                            onClick={() => {
                                              setSelectedHeirToEdit(heir);
                                              setEditHeirForm({
                                                name: heir.name,
                                                principalId: prinText,
                                                allocationPercentage: heir.allocation_percentage,
                                              });
                                              setIsEditHeirOpen(true);
                                            }}
                                          >
                                            <Icon as={FaEdit} />
                                          </Button>
                                          <Button
                                            size="xs"
                                            variant="ghost"
                                            colorScheme="red"
                                            onClick={() => handleRemoveHeir(prinText)}
                                          >
                                            <Icon as={FaTrash} />
                                          </Button>
                                        </HStack>
                                      </Flex>

                                      <Box p={2.5} bg="gray.50" borderRadius="lg" fontSize="xs">
                                        <HStack justify="space-between" mb={1}>
                                          <Text color="gray.500" fontSize="11px">
                                            Principal ID:
                                          </Text>
                                          <Button
                                            size="xs"
                                            variant="ghost"
                                            onClick={() => {
                                              navigator.clipboard.writeText(prinText);
                                              toast({
                                                title: "Copied Principal ID",
                                                status: "success",
                                                duration: 1500,
                                              });
                                            }}
                                          >
                                            <Icon as={FaCopy} fontSize="10px" />
                                          </Button>
                                        </HStack>
                                        <Text fontFamily="mono" fontSize="11px" color="gray.700" isTruncated>
                                          {prinText}
                                        </Text>
                                      </Box>

                                      <Box>
                                        <Flex justify="space-between" fontSize="11px" mb={1}>
                                          <Text color="gray.500">Asset Share:</Text>
                                          <Text fontWeight="bold" color="blue.600">
                                            {heir.allocation_percentage}% of all vault assets
                                          </Text>
                                        </Flex>
                                        <Progress
                                          value={heir.allocation_percentage}
                                          size="xs"
                                          colorScheme="blue"
                                          borderRadius="full"
                                        />
                                      </Box>
                                    </VStack>
                                  </CardBody>
                                </Card>
                              );
                            })}
                          </SimpleGrid>
                        )}
                      </VStack>
                    </TabPanel>

                    {/* TAB 3: DEAD MAN'S SWITCH AUTOMATION (Heartbeat-feature-implemented Branch) */}
                    <TabPanel p={{ base: 4, md: 6 }}>
                      <VStack align="stretch" spacing={6}>
                        <Flex justify="space-between" align="center" wrap="wrap" gap={4}>
                          <Box>
                            <HStack spacing={2}>
                              <Heading size="md" color="gray.800">
                                Dead Man's Switch Automation Engine
                              </Heading>
                              <Badge colorScheme="red">Heartbeat-feature-implemented Branch</Badge>
                            </HStack>
                            <Text color="gray.500" fontSize="sm" mt={0.5}>
                              Routine activity verification with automated canister asset execution upon inactivity.
                            </Text>
                          </Box>

                          <Button
                            colorScheme="brand"
                            variant="outline"
                            leftIcon={<FaCog />}
                            onClick={() => setIsDmsSettingsOpen(true)}
                            borderRadius="xl"
                          >
                            Configure Intervals
                          </Button>
                        </Flex>

                        {/* State Machine Flow Visualizer */}
                        <Card variant="outline" bg="white" borderRadius="xl" p={5}>
                          <VStack align="stretch" spacing={4}>
                            <Text fontSize="xs" fontWeight="bold" color="gray.600" textTransform="uppercase">
                              Autonomous State Lifecycle
                            </Text>
                            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
                              <Box
                                p={4}
                                borderRadius="xl"
                                bg={vaultStatus === "Active" ? "green.50" : "gray.50"}
                                border="1px solid"
                                borderColor={vaultStatus === "Active" ? "green.300" : "gray.200"}
                              >
                                <HStack spacing={2} mb={1}>
                                  <Icon as={FaCheckCircle} color={vaultStatus === "Active" ? "green.500" : "gray.400"} />
                                  <Text fontWeight="bold" fontSize="sm" color={vaultStatus === "Active" ? "green.900" : "gray.700"}>
                                    1. Active State
                                  </Text>
                                </HStack>
                                <Text fontSize="xs" color="gray.600">
                                  Owner checks in periodically. Next check-in is scheduled for every {dmsSettingsForm.heartbeatIntervalDays} days.
                                </Text>
                              </Box>

                              <Box
                                p={4}
                                borderRadius="xl"
                                bg={vaultStatus === "Pending" ? "orange.50" : "gray.50"}
                                border="1px solid"
                                borderColor={vaultStatus === "Pending" ? "orange.300" : "gray.200"}
                              >
                                <HStack spacing={2} mb={1}>
                                  <Icon as={FaClock} color={vaultStatus === "Pending" ? "orange.500" : "gray.400"} />
                                  <Text fontWeight="bold" fontSize="sm" color={vaultStatus === "Pending" ? "orange.900" : "gray.700"}>
                                    2. Grace Period (Pending)
                                  </Text>
                                </HStack>
                                <Text fontSize="xs" color="gray.600">
                                  Missed deadline triggers a {dmsSettingsForm.gracePeriodDays}-day grace period before asset distribution.
                                </Text>
                              </Box>

                              <Box
                                p={4}
                                borderRadius="xl"
                                bg={vaultStatus === "Released" ? "purple.50" : "gray.50"}
                                border="1px solid"
                                borderColor={vaultStatus === "Released" ? "purple.300" : "gray.200"}
                              >
                                <HStack spacing={2} mb={1}>
                                  <Icon as={FaGift} color={vaultStatus === "Released" ? "purple.500" : "gray.400"} />
                                  <Text fontWeight="bold" fontSize="sm" color={vaultStatus === "Released" ? "purple.900" : "gray.700"}>
                                    3. Released to Heirs
                                  </Text>
                                </HStack>
                                <Text fontSize="xs" color="gray.600">
                                  Canister unlocks assets and executes transfer allocations to designated beneficiaries.
                                </Text>
                              </Box>
                            </SimpleGrid>
                          </VStack>
                        </Card>

                        {/* Interactive Testing & Simulation Sandbox */}
                        <Card variant="outline" bg="white" borderRadius="xl" p={5}>
                          <VStack align="stretch" spacing={4}>
                            <HStack justify="space-between">
                              <HStack>
                                <Icon as={FaBolt} color="orange.500" />
                                <Heading size="xs" textTransform="uppercase" color="gray.700">
                                  Interactive Switch Simulation Sandbox
                                </Heading>
                              </HStack>
                              <Badge colorScheme="orange">Protocol Simulation Tool</Badge>
                            </HStack>
                            <Text fontSize="xs" color="gray.600">
                              Fast-forward smart contract timestamps to test how the dApp responds to missed check-ins and asset release:
                            </Text>

                            <SimpleGrid columns={{ base: 1, sm: 3 }} spacing={3}>
                              <Button
                                size="sm"
                                colorScheme="green"
                                leftIcon={<FaHeartbeat />}
                                onClick={handleCheckIn}
                                isLoading={checkingIn}
                              >
                                Send Real Heartbeat
                              </Button>

                              <Button
                                size="sm"
                                colorScheme="red"
                                variant="outline"
                                leftIcon={<FaClock />}
                                onClick={async () => {
                                  simulateOverdueVault();
                                  await loadAllData();
                                  toast({
                                    title: "Fast-Forward: Overdue Warning (+35 Days)",
                                    description: "Simulated missed check-in. Vault is now in grace period warning.",
                                    status: "warning",
                                  });
                                }}
                              >
                                Simulate Overdue (+35d)
                              </Button>

                              <Button
                                size="sm"
                                colorScheme="purple"
                                variant="outline"
                                leftIcon={<FaGift />}
                                onClick={async () => {
                                  simulateReleasedVault();
                                  await loadAllData();
                                  toast({
                                    title: "Fast-Forward: Vault Released (+45 Days)",
                                    description: "Simulated grace period expiration. Assets are released to heirs!",
                                    status: "info",
                                  });
                                }}
                              >
                                Simulate Release (+45d)
                              </Button>
                            </SimpleGrid>
                          </VStack>
                        </Card>
                      </VStack>
                    </TabPanel>

                    {/* TAB 4: BENEFICIARY CLAIM PORTAL */}
                    <TabPanel p={{ base: 4, md: 6 }}>
                      <VStack align="stretch" spacing={6}>
                        <Box>
                          <HStack spacing={2}>
                            <Heading size="md" color="gray.800">
                              Beneficiary Inheritance Portal
                            </Heading>
                            <Badge colorScheme={vaultStatus === "Released" ? "purple" : "gray"}>
                              {vaultStatus === "Released" ? "Unlocked & Ready" : "Locked (Vault Active)"}
                            </Badge>
                          </HStack>
                          <Text color="gray.500" fontSize="sm" mt={0.5}>
                            Preview what designated heirs see when accessing the dApp to claim their inheritance.
                          </Text>
                        </Box>

                        {vaultStatus !== "Released" ? (
                          <Card variant="outline" bg="white" borderRadius="xl" p={8} textAlign="center">
                            <VStack spacing={4} maxW="md" mx="auto">
                              <Box p={4} bg="gray.100" color="gray.400" borderRadius="full">
                                <Icon as={FaShieldAlt} w={8} h={8} />
                              </Box>
                              <Heading size="sm" color="gray.700">
                                Assets Are Currently Protected
                              </Heading>
                              <Text fontSize="sm" color="gray.500">
                                Because the vault owner's check-in status is active, assets remain securely held in the smart contract vault.
                              </Text>
                              <Button
                                size="sm"
                                colorScheme="purple"
                                variant="outline"
                                leftIcon={<FaGift />}
                                onClick={async () => {
                                  simulateReleasedVault();
                                  await loadAllData();
                                }}
                              >
                                Test Released State Preview
                              </Button>
                            </VStack>
                          </Card>
                        ) : (
                          <VStack align="stretch" spacing={4}>
                            <Card bg="purple.50" borderColor="purple.200" borderWidth="1px" borderRadius="xl">
                              <CardBody p={5}>
                                <HStack spacing={3}>
                                  <Icon as={FaGift} color="purple.600" w={6} h={6} />
                                  <Box>
                                    <Heading size="xs" color="purple.900">
                                      Inheritance Distribution Active
                                    </Heading>
                                    <Text fontSize="xs" color="purple.700">
                                      The dead man's switch has triggered. Assets are allocated across {heirs.length} beneficiaries according to registered shares.
                                    </Text>
                                  </Box>
                                </HStack>
                              </CardBody>
                            </Card>

                            <Heading size="xs" color="gray.600" textTransform="uppercase">
                              Inherited Distribution Breakdown
                            </Heading>

                            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                              {heirs.map((heir, idx) => (
                                <Card key={idx} variant="outline" bg="white" borderRadius="xl">
                                  <CardBody p={4}>
                                    <VStack align="stretch" spacing={3}>
                                      <Flex justify="space-between" align="center">
                                        <HStack>
                                          <Avatar size="sm" name={heir.name} bg="purple.500" color="white" />
                                          <Box>
                                            <Text fontWeight="bold" fontSize="sm" color="gray.800">
                                              {heir.name}
                                            </Text>
                                            <Badge colorScheme="purple" fontSize="10px">
                                              Share: {heir.allocation_percentage}%
                                            </Badge>
                                          </Box>
                                        </HStack>
                                        <Badge colorScheme="green">Claim Verified</Badge>
                                      </Flex>

                                      <Divider />

                                      <Text fontSize="xs" color="gray.500" fontWeight="medium">
                                        Allocated Assets:
                                      </Text>
                                      <VStack align="stretch" spacing={1.5}>
                                        {assets.length === 0 ? (
                                          <Text fontSize="xs" color="gray.400">
                                            No assets in vault.
                                          </Text>
                                        ) : (
                                          assets.map((asset) => {
                                            const totalAmount =
                                              asset.asset_type?.ICRC2Token?.amount || 1000;
                                            const heirShare = Math.floor(
                                              (Number(totalAmount) * Number(heir.allocation_percentage)) / 100
                                            );
                                            return (
                                              <HStack
                                                key={asset.id}
                                                justify="space-between"
                                                p={2}
                                                bg="gray.50"
                                                borderRadius="md"
                                                fontSize="xs"
                                              >
                                                <Text color="gray.700">{asset.name}</Text>
                                                <Text fontWeight="bold" color="purple.600">
                                                  {heirShare} Units ({heir.allocation_percentage}%)
                                                </Text>
                                              </HStack>
                                            );
                                          })
                                        )}
                                      </VStack>
                                    </VStack>
                                  </CardBody>
                                </Card>
                              ))}
                            </SimpleGrid>
                          </VStack>
                        )}
                      </VStack>
                    </TabPanel>

                    {/* TAB 5: AUDIT LOG */}
                    <TabPanel p={{ base: 4, md: 6 }}>
                      <VStack align="stretch" spacing={4}>
                        <Box>
                          <Heading size="md" color="gray.800">
                            Immutable Audit Trail
                          </Heading>
                          <Text color="gray.500" fontSize="sm" mt={0.5}>
                            Cryptographic event log recording state changes, check-ins, and beneficiary updates.
                          </Text>
                        </Box>

                        {auditLogs.length === 0 ? (
                          <Card variant="outline" bg="white" borderRadius="xl" p={8} textAlign="center">
                            <Text fontSize="sm" color="gray.500">
                              No events recorded yet. Actions like adding assets, heirs, or checking in will appear here.
                            </Text>
                          </Card>
                        ) : (
                          <VStack align="stretch" spacing={2.5}>
                            {auditLogs.map((log) => (
                              <Card key={log.id} variant="outline" bg="white" borderRadius="xl">
                                <CardBody p={3.5}>
                                  <Flex justify="space-between" align="center" wrap="wrap" gap={2}>
                                    <HStack spacing={3}>
                                      <Box p={2} bg="gray.100" borderRadius="md" color="gray.600">
                                        <Icon as={FaHistory} fontSize="xs" />
                                      </Box>
                                      <Box>
                                        <Text fontSize="xs" fontWeight="bold" color="gray.800">
                                          {log.type}
                                        </Text>
                                        <Text fontSize="xs" color="gray.600">
                                          {log.details}
                                        </Text>
                                      </Box>
                                    </HStack>
                                    <Text fontSize="11px" color="gray.400">
                                      {new Date(log.timestamp).toLocaleTimeString()}
                                    </Text>
                                  </Flex>
                                </CardBody>
                              </Card>
                            ))}
                          </VStack>
                        )}
                      </VStack>
                    </TabPanel>
                  </TabPanels>
                </Tabs>
              </Card>
            )}
          </>
        )}
      </Container>

      {/* MODAL: ADD ASSET (Assets-Addition Branch) */}
      <Modal isOpen={isAddAssetOpen} onClose={() => setIsAddAssetOpen(false)} size="lg">
        <ModalOverlay backdropFilter="blur(2px)" />
        <ModalContent borderRadius="2xl">
          <ModalHeader>Add Digital Asset to Vault</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel fontSize="xs">Asset Name</FormLabel>
                <Input
                  placeholder="e.g. Treasury ICP, ckBTC Savings"
                  value={assetForm.name}
                  onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })}
                />
              </FormControl>

              <FormControl>
                <FormLabel fontSize="xs">Description</FormLabel>
                <Textarea
                  placeholder="Describe this asset and any specific legacy instructions"
                  value={assetForm.description}
                  onChange={(e) => setAssetForm({ ...assetForm, description: e.target.value })}
                  rows={2}
                />
              </FormControl>

              <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={3} w="full">
                <FormControl>
                  <FormLabel fontSize="xs">Asset Type</FormLabel>
                  <Select
                    value={assetForm.tokenType}
                    onChange={(e) => setAssetForm({ ...assetForm, tokenType: e.target.value })}
                  >
                    <option value="ICRC2Token">ICRC-2 Standard Token</option>
                  </Select>
                </FormControl>

                <FormControl isRequired>
                  <FormLabel fontSize="xs">Amount (Units)</FormLabel>
                  <Input
                    type="number"
                    value={assetForm.amount}
                    onChange={(e) => setAssetForm({ ...assetForm, amount: e.target.value })}
                  />
                </FormControl>
              </SimpleGrid>

              <FormControl>
                <FormLabel fontSize="xs">Ledger Canister Principal</FormLabel>
                <Input
                  value={assetForm.ledgerCanister}
                  onChange={(e) => setAssetForm({ ...assetForm, ledgerCanister: e.target.value })}
                  fontFamily="mono"
                  fontSize="xs"
                />
                <FormHelperText fontSize="10px">
                  Default: Internet Computer ICP Ledger (`ryjl3-hexac-ancestor-cai`)
                </FormHelperText>
              </FormControl>

              {heirs.length > 0 && (
                <FormControl>
                  <FormLabel fontSize="xs">Direct Heir Assignment (Optional)</FormLabel>
                  <Select
                    placeholder="Distribute according to vault defaults"
                    value={assetForm.heirPrincipal}
                    onChange={(e) => setAssetForm({ ...assetForm, heirPrincipal: e.target.value })}
                  >
                    {heirs.map((h, i) => {
                      const p = h.heir_prin?.toText ? h.heir_prin.toText() : String(h.heir_prin);
                      return (
                        <option key={i} value={p}>
                          {h.name} ({p.slice(0, 10)}...)
                        </option>
                      );
                    })}
                  </Select>
                </FormControl>
              )}
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={() => setIsAddAssetOpen(false)}>
              Cancel
            </Button>
            <Button colorScheme="brand" onClick={handleAddAssetSubmit}>
              Deposit Asset
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* MODAL: ADD HEIR (Heir-Addition Branch) */}
      <Modal isOpen={isAddHeirOpen} onClose={() => setIsAddHeirOpen(false)} size="lg">
        <ModalOverlay backdropFilter="blur(2px)" />
        <ModalContent borderRadius="2xl">
          <ModalHeader>Assign New Beneficiary</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel fontSize="xs">Beneficiary Full Name</FormLabel>
                <Input
                  placeholder="e.g. Alice Johnson"
                  value={heirForm.name}
                  onChange={(e) => setHeirForm({ ...heirForm, name: e.target.value })}
                />
              </FormControl>

              <FormControl isRequired>
                <Flex justify="space-between" align="center" mb={1}>
                  <FormLabel fontSize="xs" mb={0}>
                    Internet Computer Principal ID
                  </FormLabel>
                  <Button
                    size="xs"
                    variant="link"
                    colorScheme="brand"
                    onClick={() =>
                      setHeirForm({
                        ...heirForm,
                        principalId: generateSimulatedPrincipal(),
                      })
                    }
                  >
                    Generate Test Principal
                  </Button>
                </Flex>
                <Input
                  placeholder="e.g. 2vxsx-fae... or paste principal"
                  value={heirForm.principalId}
                  onChange={(e) => setHeirForm({ ...heirForm, principalId: e.target.value })}
                  fontFamily="mono"
                  fontSize="xs"
                />
              </FormControl>

              <FormControl isRequired>
                <Flex justify="space-between" align="center" mb={1}>
                  <FormLabel fontSize="xs" mb={0}>
                    Allocation Share: {heirForm.allocationPercentage}%
                  </FormLabel>
                  <Text fontSize="xs" color="gray.500">
                    Max Available: {remainingAllocationPct}%
                  </Text>
                </Flex>
                <Slider
                  min={1}
                  max={remainingAllocationPct || 100}
                  value={heirForm.allocationPercentage}
                  onChange={(val) => setHeirForm({ ...heirForm, allocationPercentage: val })}
                >
                  <SliderTrack>
                    <SliderFilledTrack bg="brand.500" />
                  </SliderTrack>
                  <SliderThumb />
                </Slider>
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={() => setIsAddHeirOpen(false)}>
              Cancel
            </Button>
            <Button colorScheme="blue" onClick={handleAddHeirSubmit}>
              Assign Beneficiary
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* MODAL: EDIT HEIR */}
      <Modal isOpen={isEditHeirOpen} onClose={() => setIsEditHeirOpen(false)} size="md">
        <ModalOverlay backdropFilter="blur(2px)" />
        <ModalContent borderRadius="2xl">
          <ModalHeader>Update Beneficiary Allocation</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel fontSize="xs">Beneficiary Name</FormLabel>
                <Input
                  value={editHeirForm.name}
                  onChange={(e) => setEditHeirForm({ ...editHeirForm, name: e.target.value })}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel fontSize="xs">
                  Allocation Share: {editHeirForm.allocationPercentage}%
                </FormLabel>
                <Slider
                  min={1}
                  max={100}
                  value={editHeirForm.allocationPercentage}
                  onChange={(val) =>
                    setEditHeirForm({ ...editHeirForm, allocationPercentage: val })
                  }
                >
                  <SliderTrack>
                    <SliderFilledTrack bg="blue.500" />
                  </SliderTrack>
                  <SliderThumb />
                </Slider>
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={() => setIsEditHeirOpen(false)}>
              Cancel
            </Button>
            <Button colorScheme="blue" onClick={handleEditHeirSubmit}>
              Save Changes
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* MODAL: DEAD MAN'S SWITCH SETTINGS */}
      <Modal isOpen={isDmsSettingsOpen} onClose={() => setIsDmsSettingsOpen(false)} size="md">
        <ModalOverlay backdropFilter="blur(2px)" />
        <ModalContent borderRadius="2xl">
          <ModalHeader>Check-In Schedule & Inactivity Rules</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel fontSize="xs">Heartbeat Check-In Interval (Days)</FormLabel>
                <Select
                  value={dmsSettingsForm.heartbeatIntervalDays}
                  onChange={(e) =>
                    setDmsSettingsForm({
                      ...dmsSettingsForm,
                      heartbeatIntervalDays: Number(e.target.value),
                    })
                  }
                >
                  <option value={7}>7 Days (Weekly)</option>
                  <option value={14}>14 Days (Bi-weekly)</option>
                  <option value={30}>30 Days (Monthly — Recommended)</option>
                  <option value={60}>60 Days (Two Months)</option>
                  <option value={90}>90 Days (Quarterly)</option>
                  <option value={180}>180 Days (Semi-Annual)</option>
                  <option value={365}>365 Days (Annual)</option>
                </Select>
                <FormHelperText fontSize="10px">
                  How frequently you must send a proof-of-life heartbeat ping.
                </FormHelperText>
              </FormControl>

              <FormControl isRequired>
                <FormLabel fontSize="xs">Grace Period Before Release (Days)</FormLabel>
                <Select
                  value={dmsSettingsForm.gracePeriodDays}
                  onChange={(e) =>
                    setDmsSettingsForm({
                      ...dmsSettingsForm,
                      gracePeriodDays: Number(e.target.value),
                    })
                  }
                >
                  <option value={3}>3 Days</option>
                  <option value={7}>7 Days (Recommended)</option>
                  <option value={14}>14 Days</option>
                  <option value={30}>30 Days</option>
                </Select>
                <FormHelperText fontSize="10px">
                  Buffer period after a missed deadline during which warnings are sent before assets are released.
                </FormHelperText>
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={() => setIsDmsSettingsOpen(false)}>
              Cancel
            </Button>
            <Button colorScheme="brand" onClick={handleSaveDmsSettings}>
              Update Schedule
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Recruiter & System Guide Modal */}
      <RecruiterGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        onVaultUpdated={loadAllData}
      />

      {/* Branch & Architecture Explorer Modal */}
      <BranchExplorerModal
        isOpen={isBranchExplorerOpen}
        onClose={() => setIsBranchExplorerOpen(false)}
      />
    </Box>
  );
};
