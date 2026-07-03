/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { useState } from "react";
import { isEmpty } from "lodash-es";
import Link from "next/link";
import { useForm } from "react-hook-form";
// plane internal packages
import { API_BASE_URL } from "@plane/constants";
import { Button, getButtonStyling } from "@plane/propel/button";
import { TOAST_TYPE, setToast } from "@plane/propel/toast";
import type {
  IFormattedInstanceConfiguration,
  TInstanceAzureEntraIDAuthenticationConfigurationKeys,
} from "@plane/types";
// components
import { CodeBlock } from "@/components/common/code-block";
import { ConfirmDiscardModal } from "@/components/common/confirm-discard-modal";
import type { TControllerInputFormField } from "@/components/common/controller-input";
import { ControllerInput } from "@/components/common/controller-input";
import type { TControllerSwitchFormField } from "@/components/common/controller-switch";
import { ControllerSwitch } from "@/components/common/controller-switch";
import type { TCopyField } from "@/components/common/copy-field";
import { CopyField } from "@/components/common/copy-field";
// hooks
import { useInstance } from "@/hooks/store";

type Props = {
  config: IFormattedInstanceConfiguration;
};

type AzureEntraIDConfigFormValues = Record<TInstanceAzureEntraIDAuthenticationConfigurationKeys, string>;

export function InstanceAzureEntraIDConfigForm(props: Props) {
  const { config } = props;
  // states
  const [isDiscardChangesModalOpen, setIsDiscardChangesModalOpen] = useState(false);
  // store hooks
  const { updateInstanceConfigurations } = useInstance();
  // form data
  const {
    handleSubmit,
    control,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<AzureEntraIDConfigFormValues>({
    defaultValues: {
      AZURE_ENTRA_ID_TENANT_ID: config["AZURE_ENTRA_ID_TENANT_ID"],
      AZURE_ENTRA_ID_CLIENT_ID: config["AZURE_ENTRA_ID_CLIENT_ID"],
      AZURE_ENTRA_ID_CLIENT_SECRET: config["AZURE_ENTRA_ID_CLIENT_SECRET"],
      ENABLE_AZURE_ENTRA_ID_SYNC: config["ENABLE_AZURE_ENTRA_ID_SYNC"] || "0",
    },
  });

  const originURL = !isEmpty(API_BASE_URL) ? API_BASE_URL : typeof window !== "undefined" ? window.location.origin : "";

  const AZURE_FORM_FIELDS: TControllerInputFormField[] = [
    {
      key: "AZURE_ENTRA_ID_TENANT_ID",
      type: "text",
      label: "Tenant ID",
      description: (
        <>
          The Directory (tenant) ID from your{" "}
          <a
            tabIndex={-1}
            href="https://portal.azure.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade"
            target="_blank"
            className="text-accent-primary hover:underline"
            rel="noreferrer"
          >
            Azure App Registration.
          </a>
        </>
      ),
      placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
      error: Boolean(errors.AZURE_ENTRA_ID_TENANT_ID),
      required: true,
    },
    {
      key: "AZURE_ENTRA_ID_CLIENT_ID",
      type: "text",
      label: "Application (Client) ID",
      description: (
        <>
          The Application (client) ID from your{" "}
          <a
            tabIndex={-1}
            href="https://portal.azure.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade"
            target="_blank"
            className="text-accent-primary hover:underline"
            rel="noreferrer"
          >
            Azure App Registration.
          </a>
        </>
      ),
      placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
      error: Boolean(errors.AZURE_ENTRA_ID_CLIENT_ID),
      required: true,
    },
    {
      key: "AZURE_ENTRA_ID_CLIENT_SECRET",
      type: "password",
      label: "Client secret",
      description: (
        <>
          A client secret created under{" "}
          <a
            tabIndex={-1}
            href="https://portal.azure.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade"
            target="_blank"
            className="text-accent-primary hover:underline"
            rel="noreferrer"
          >
            Certificates &amp; secrets
          </a>{" "}
          in your Azure App Registration.
        </>
      ),
      placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      error: Boolean(errors.AZURE_ENTRA_ID_CLIENT_SECRET),
      required: true,
    },
  ];

  const AZURE_FORM_SWITCH_FIELD: TControllerSwitchFormField<AzureEntraIDConfigFormValues> = {
    name: "ENABLE_AZURE_ENTRA_ID_SYNC",
    label: "Azure Entra ID",
  };

  const AZURE_SERVICE_FIELD: TCopyField[] = [
    {
      key: "redirect-uri",
      label: "Redirect URI",
      url: `${originURL}/auth/azure-entra-id/callback/`,
      description: (
        <>
          Add this URL as a{" "}
          <a
            tabIndex={-1}
            href="https://portal.azure.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade"
            target="_blank"
            className="text-accent-primary hover:underline"
            rel="noreferrer"
          >
            Redirect URI
          </a>{" "}
          (type: Web) in your Azure App Registration.
        </>
      ),
    },
  ];

  const onSubmit = async (formData: AzureEntraIDConfigFormValues) => {
    const payload: Partial<AzureEntraIDConfigFormValues> = { ...formData };

    try {
      const response = await updateInstanceConfigurations(payload);
      setToast({
        type: TOAST_TYPE.SUCCESS,
        title: "Done!",
        message: "Your Azure Entra ID authentication is configured. You should test it now.",
      });
      reset({
        AZURE_ENTRA_ID_TENANT_ID: response.find((item) => item.key === "AZURE_ENTRA_ID_TENANT_ID")?.value,
        AZURE_ENTRA_ID_CLIENT_ID: response.find((item) => item.key === "AZURE_ENTRA_ID_CLIENT_ID")?.value,
        AZURE_ENTRA_ID_CLIENT_SECRET: response.find((item) => item.key === "AZURE_ENTRA_ID_CLIENT_SECRET")?.value,
        ENABLE_AZURE_ENTRA_ID_SYNC: response.find((item) => item.key === "ENABLE_AZURE_ENTRA_ID_SYNC")?.value,
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleGoBack = (e: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => {
    if (isDirty) {
      e.preventDefault();
      setIsDiscardChangesModalOpen(true);
    }
  };

  return (
    <>
      <ConfirmDiscardModal
        isOpen={isDiscardChangesModalOpen}
        onDiscardHref="/authentication"
        handleClose={() => setIsDiscardChangesModalOpen(false)}
      />
      <div className="flex flex-col gap-8">
        <div className="grid w-full grid-cols-2 gap-x-12 gap-y-8">
          <div className="col-span-2 flex flex-col gap-y-4 pt-1 md:col-span-1">
            <div className="pt-2.5 text-18 font-medium">Azure Entra ID-provided details for Plane</div>
            {AZURE_FORM_FIELDS.map((field) => (
              <ControllerInput
                key={field.key}
                control={control}
                type={field.type}
                name={field.key}
                label={field.label}
                description={field.description}
                placeholder={field.placeholder}
                error={field.error}
                required={field.required}
              />
            ))}
            <ControllerSwitch control={control} field={AZURE_FORM_SWITCH_FIELD} />
            <div className="flex flex-col gap-1 pt-4">
              <div className="flex items-center gap-4">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={(e) => void handleSubmit(onSubmit)(e)}
                  loading={isSubmitting}
                  disabled={!isDirty}
                >
                  {isSubmitting ? "Saving" : "Save changes"}
                </Button>
                <Link href="/authentication" className={getButtonStyling("secondary", "lg")} onClick={handleGoBack}>
                  Go back
                </Link>
              </div>
            </div>
          </div>
          <div className="col-span-2 md:col-span-1">
            <div className="flex flex-col gap-y-4 rounded-lg bg-layer-1 px-6 pt-1.5 pb-4">
              <div className="pt-2 text-18 font-medium">Plane-provided details for Azure</div>
              {AZURE_SERVICE_FIELD.map((field) => (
                <CopyField key={field.key} label={field.label} url={field.url} description={field.description} />
              ))}
              <div className="flex flex-col gap-1">
                <div className="text-sm font-medium text-secondary">Required API permissions</div>
                <p className="text-sm text-tertiary">
                  Ensure your Azure App Registration has the following Microsoft Graph delegated permissions:{" "}
                  <CodeBlock>openid</CodeBlock>, <CodeBlock>email</CodeBlock>, <CodeBlock>profile</CodeBlock>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
