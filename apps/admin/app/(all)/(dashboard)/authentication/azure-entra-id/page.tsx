/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { useState } from "react";
import { observer } from "mobx-react";
import useSWR from "swr";
// plane internal packages
import { setPromiseToast } from "@plane/propel/toast";
import { Loader, ToggleSwitch } from "@plane/ui";
// assets
import azureEntraIDLogo from "@/app/assets/logos/azure-entra-id-logo.svg?url";
// components
import { AuthenticationMethodCard } from "@/components/authentication/authentication-method-card";
import { PageWrapper } from "@/components/common/page-wrapper";
// hooks
import { useInstance } from "@/hooks/store";
// local
import { InstanceAzureEntraIDConfigForm } from "./form";

const InstanceAzureEntraIDAuthenticationPage = observer(function InstanceAzureEntraIDAuthenticationPage() {
  // store
  const { fetchInstanceConfigurations, formattedConfig, updateInstanceConfigurations } = useInstance();
  // state
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  // config
  const enableAzureEntraIDConfig = formattedConfig?.IS_AZURE_ENTRA_ID_ENABLED ?? "";
  useSWR("INSTANCE_CONFIGURATIONS", () => fetchInstanceConfigurations());

  const updateConfig = async (key: "IS_AZURE_ENTRA_ID_ENABLED", value: string) => {
    setIsSubmitting(true);

    const payload = {
      [key]: value,
    };

    const updateConfigPromise = updateInstanceConfigurations(payload);

    setPromiseToast(updateConfigPromise, {
      loading: "Saving Configuration",
      success: {
        title: "Configuration saved",
        message: () => `Azure Entra ID authentication is now ${value === "1" ? "active" : "disabled"}.`,
      },
      error: {
        title: "Error",
        message: () => "Failed to save configuration",
      },
    });

    await updateConfigPromise
      .then(() => {
        setIsSubmitting(false);
      })
      .catch((err) => {
        console.error(err);
        setIsSubmitting(false);
      });
  };

  const isAzureEntraIDEnabled = enableAzureEntraIDConfig === "1";

  return (
    <PageWrapper
      customHeader={
        <AuthenticationMethodCard
          name="Azure Entra ID"
          description="Allow members to login or sign up to Plane with their Microsoft Entra ID (Azure AD) accounts."
          icon={<img src={azureEntraIDLogo} height={24} width={24} alt="Azure Entra ID Logo" />}
          config={
            <ToggleSwitch
              value={isAzureEntraIDEnabled}
              onChange={() => {
                updateConfig("IS_AZURE_ENTRA_ID_ENABLED", isAzureEntraIDEnabled ? "0" : "1");
              }}
              size="sm"
              disabled={isSubmitting || !formattedConfig?.AZURE_ENTRA_ID_TENANT_ID}
            />
          }
        />
      }
    >
      {formattedConfig ? (
        <InstanceAzureEntraIDConfigForm config={formattedConfig} />
      ) : (
        <Loader className="space-y-8">
          <Loader.Item height="50px" width="100%" />
          <Loader.Item height="50px" width="100%" />
          <Loader.Item height="50px" width="100%" />
        </Loader>
      )}
    </PageWrapper>
  );
});

export default InstanceAzureEntraIDAuthenticationPage;
